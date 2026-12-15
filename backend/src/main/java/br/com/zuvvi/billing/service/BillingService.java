package br.com.zuvvi.billing.service;

import br.com.zuvvi.billing.domain.*;
import br.com.zuvvi.billing.event.BillingEvents.*;
import br.com.zuvvi.billing.repository.*;
import br.com.zuvvi.shared.tenancy.TenantContext;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

@Service
public class BillingService {

    private final PlanoRepository planoRepository;
    private final AssinaturaRepository assinaturaRepository;
    private final FaturaRepository faturaRepository;
    private final PagamentoRepository pagamentoRepository;
    private final EventoGatewayRepository eventoGatewayRepository;
    private final ApplicationEventPublisher eventPublisher;

    public BillingService(
            PlanoRepository planoRepository,
            AssinaturaRepository assinaturaRepository,
            FaturaRepository faturaRepository,
            PagamentoRepository pagamentoRepository,
            EventoGatewayRepository eventoGatewayRepository,
            ApplicationEventPublisher eventPublisher
    ) {
        this.planoRepository = planoRepository;
        this.assinaturaRepository = assinaturaRepository;
        this.faturaRepository = faturaRepository;
        this.pagamentoRepository = pagamentoRepository;
        this.eventoGatewayRepository = eventoGatewayRepository;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public Assinatura assinarCrmCompleto(AssinarCrmRequest req) {
        Long lojaId = TenantContext.requireLojaId();
        Plano crmPlano = planoRepository.findByCodigo("CRM_COMPLETO")
                .orElseThrow(() -> new IllegalStateException("Plano CRM_COMPLETO não encontrado"));

        String gateway = req.gateway() != null && !req.gateway().isBlank() ? req.gateway() : "ASAAS";
        String gwAssinaturaId = req.gatewayAssinaturaId() != null && !req.gatewayAssinaturaId().isBlank()
                ? req.gatewayAssinaturaId()
                : "sub_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);

        Assinatura assinatura = new Assinatura();
        assinatura.setLojaId(lojaId);
        assinatura.setPlanoId(crmPlano.getId());
        assinatura.setGateway(gateway);
        assinatura.setGatewayAssinaturaId(gwAssinaturaId);
        assinatura.setStatus(Assinatura.Status.PENDENTE);
        assinatura.setInicioEm(Instant.now());
        assinatura.setProximoVencimento(LocalDate.now().plusMonths(1));
        assinatura = assinaturaRepository.save(assinatura);

        if (req.codigoIndicacao() != null && !req.codigoIndicacao().isBlank()) {
            String forma = req.formaAtribuicao() != null && !req.formaAtribuicao().isBlank()
                    ? req.formaAtribuicao()
                    : "CODIGO";
            eventPublisher.publishEvent(new AssinaturaCriadaEvent(
                    assinatura.getId(),
                    lojaId,
                    req.codigoIndicacao().trim().toUpperCase(),
                    forma
            ));
        }
        return assinatura;
    }

    @Transactional
    public WebhookResult processarWebhook(WebhookRequest req, String rawPayloadJson) {
        if (eventoGatewayRepository.existsByGatewayAndEventoExternoId(req.gateway(), req.eventoExternoId())) {
            return new WebhookResult(false, "DUPLICADO_IGNORADO");
        }

        EventoGateway eg = new EventoGateway();
        eg.setGateway(req.gateway());
        eg.setEventoExternoId(req.eventoExternoId());
        eg.setTipoEvento(req.tipoEvento());
        eg.setPayloadJson(rawPayloadJson);
        eg = eventoGatewayRepository.save(eg);

        switch (req.tipoEvento()) {
            case "PAGAMENTO_CONFIRMADO" -> handlePagamentoConfirmado(req);
            case "PAGAMENTO_ESTORNADO", "CHARGEBACK" -> handlePagamentoEstornado(req);
            default -> {
                eg.setStatus(EventoGateway.Status.IGNORADO);
                eg.setProcessadoEm(Instant.now());
                eventoGatewayRepository.save(eg);
                return new WebhookResult(true, "IGNORADO");
            }
        }

        eg.setStatus(EventoGateway.Status.PROCESSADO);
        eg.setProcessadoEm(Instant.now());
        eventoGatewayRepository.save(eg);
        return new WebhookResult(true, "PROCESSADO");
    }

    private void handlePagamentoConfirmado(WebhookRequest req) {
        Assinatura assinatura = assinaturaRepository
                .findByGatewayAndGatewayAssinaturaId(req.gateway(), req.gatewayAssinaturaId())
                .orElseThrow(() -> new IllegalArgumentException("Assinatura não encontrada para gateway: " + req.gatewayAssinaturaId()));

        Instant now = Instant.now();
        int parcela = req.numeroParcela() != null ? req.numeroParcela() : 1;

        Fatura fatura = faturaRepository.findByAssinaturaIdAndNumeroParcela(assinatura.getId(), parcela)
                .orElseGet(() -> {
                    Fatura f = new Fatura();
                    f.setLojaId(assinatura.getLojaId());
                    f.setAssinaturaId(assinatura.getId());
                    f.setCompetencia(YearMonth.now().toString());
                    f.setNumeroParcela(parcela);
                    f.setValor(req.valorBruto());
                    f.setVencimento(LocalDate.now());
                    return f;
                });
        fatura.setStatus(Fatura.Status.PAGA);
        fatura = faturaRepository.save(fatura);

        Pagamento pag = pagamentoRepository.findByGatewayAndGatewayPagamentoId(req.gateway(), req.gatewayPagamentoId())
                .orElseGet(Pagamento::new);
        pag.setLojaId(assinatura.getLojaId());
        pag.setFaturaId(fatura.getId());
        pag.setAssinaturaId(assinatura.getId());
        pag.setGateway(req.gateway());
        pag.setGatewayPagamentoId(req.gatewayPagamentoId());
        pag.setMetodo(req.metodo() != null ? req.metodo() : Pagamento.Metodo.PIX);
        pag.setValorBruto(req.valorBruto());
        BigDecimal taxa = req.taxaGateway() != null ? req.taxaGateway() : BigDecimal.ZERO;
        pag.setTaxaGateway(taxa);
        pag.setValorLiquido(req.valorBruto().subtract(taxa));
        pag.setStatus(Pagamento.Status.CONFIRMADO);
        pag.setPagoEm(now);
        pag = pagamentoRepository.save(pag);

        assinatura.setStatus(Assinatura.Status.ATIVA);
        assinatura.setProximoVencimento(LocalDate.now().plusMonths(1));
        assinaturaRepository.save(assinatura);

        eventPublisher.publishEvent(new PagamentoConfirmadoEvent(
                pag.getId(),
                assinatura.getId(),
                assinatura.getLojaId(),
                parcela,
                pag.getValorBruto(),
                pag.getValorLiquido(),
                now
        ));
    }

    private void handlePagamentoEstornado(WebhookRequest req) {
        Pagamento pag = pagamentoRepository.findByGatewayAndGatewayPagamentoId(req.gateway(), req.gatewayPagamentoId())
                .orElseThrow(() -> new IllegalArgumentException("Pagamento não encontrado: " + req.gatewayPagamentoId()));

        Pagamento.Status novoStatus = "CHARGEBACK".equals(req.tipoEvento())
                ? Pagamento.Status.CHARGEBACK
                : Pagamento.Status.ESTORNADO;
        pag.setStatus(novoStatus);
        pag.setEstornadoEm(Instant.now());
        pagamentoRepository.save(pag);

        faturaRepository.findById(pag.getFaturaId()).ifPresent(fatura -> {
            fatura.setStatus(Fatura.Status.ESTORNADA);
            faturaRepository.save(fatura);
        });

        eventPublisher.publishEvent(new PagamentoEstornadoEvent(
                pag.getId(),
                pag.getAssinaturaId(),
                req.tipoEvento()
        ));
    }

    public record AssinarCrmRequest(
            String gateway,
            String gatewayAssinaturaId,
            String codigoIndicacao,
            String formaAtribuicao
    ) {
    }

    public record WebhookRequest(
            @NotBlank String gateway,
            @NotBlank String eventoExternoId,
            @NotBlank String tipoEvento,
            String gatewayAssinaturaId,
            @NotBlank String gatewayPagamentoId,
            @Min(1) Integer numeroParcela,
            Pagamento.Metodo metodo,
            @NotNull @DecimalMin("0.01") BigDecimal valorBruto,
            BigDecimal taxaGateway
    ) {
    }

    public record WebhookResult(boolean processado, String status) {
    }
}
