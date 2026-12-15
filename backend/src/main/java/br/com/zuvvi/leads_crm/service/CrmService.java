package br.com.zuvvi.leads_crm.service;

import br.com.zuvvi.estoque.domain.Veiculo;
import br.com.zuvvi.estoque.service.VeiculoService;
import br.com.zuvvi.leads_crm.domain.*;
import br.com.zuvvi.leads_crm.repository.*;
import br.com.zuvvi.shared.tenancy.TenantContext;
import jakarta.validation.constraints.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;

@Service
public class CrmService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final LeadRepository leadRepository;
    private final OportunidadeRepository oportunidadeRepository;
    private final OportunidadeHistoricoRepository historicoRepository;
    private final EtapaRepository etapaRepository;
    private final PropostaRepository propostaRepository;
    private final VendaRepository vendaRepository;
    private final FunilProvisioner funilProvisioner;
    private final VeiculoService veiculoService;

    public CrmService(
            LeadRepository leadRepository,
            OportunidadeRepository oportunidadeRepository,
            OportunidadeHistoricoRepository historicoRepository,
            EtapaRepository etapaRepository,
            PropostaRepository propostaRepository,
            VendaRepository vendaRepository,
            FunilProvisioner funilProvisioner,
            VeiculoService veiculoService
    ) {
        this.leadRepository = leadRepository;
        this.oportunidadeRepository = oportunidadeRepository;
        this.historicoRepository = historicoRepository;
        this.etapaRepository = etapaRepository;
        this.propostaRepository = propostaRepository;
        this.vendaRepository = vendaRepository;
        this.funilProvisioner = funilProvisioner;
        this.veiculoService = veiculoService;
    }

    @Transactional(readOnly = true)
    public List<Lead> listarLeadsDoTenant() {
        return leadRepository.findAllByLojaIdOrderByCriadoEmDesc(TenantContext.requireLojaId());
    }

    @Transactional
    public KanbanResponse obterKanbanDoTenant() {
        Long lojaId = TenantContext.requireLojaId();
        var funil = funilProvisioner.obterOuCriarPadrao(lojaId);
        List<Oportunidade> oportunidades = oportunidadeRepository.findAllByLojaIdAndFunilIdOrderByCriadoEmDesc(
                lojaId, funil.funil().getId()
        );
        return new KanbanResponse(funil.funil(), funil.etapas(), oportunidades);
    }

    @Transactional
    public Oportunidade moverEtapa(Long oportunidadeId, Long novaEtapaId, Long usuarioId) {
        Long lojaId = TenantContext.requireLojaId();
        Oportunidade op = oportunidadeRepository.findByIdAndLojaId(oportunidadeId, lojaId)
                .orElseThrow(() -> new IllegalArgumentException("Oportunidade não encontrada para esta loja"));
        Etapa novaEtapa = etapaRepository.findByIdAndLojaId(novaEtapaId, lojaId)
                .orElseThrow(() -> new IllegalArgumentException("Etapa não encontrada para esta loja"));

        Long anteriorId = op.getEtapaId();
        op.setEtapaId(novaEtapa.getId());
        if (novaEtapa.getTipo() == Etapa.Tipo.GANHA) {
            op.setStatus(Oportunidade.Status.GANHA);
        } else if (novaEtapa.getTipo() == Etapa.Tipo.PERDIDA) {
            op.setStatus(Oportunidade.Status.PERDIDA);
        } else {
            op.setStatus(Oportunidade.Status.ABERTA);
        }
        op = oportunidadeRepository.save(op);

        OportunidadeHistorico hist = new OportunidadeHistorico();
        hist.setLojaId(lojaId);
        hist.setOportunidadeId(op.getId());
        hist.setEtapaAnteriorId(anteriorId);
        hist.setEtapaNovaId(novaEtapa.getId());
        hist.setUsuarioId(usuarioId);
        historicoRepository.save(hist);
        return op;
    }

    @Transactional
    public Proposta criarProposta(CriarPropostaRequest req, Long usuarioId) {
        Long lojaId = TenantContext.requireLojaId();
        Oportunidade op = oportunidadeRepository.findByIdAndLojaId(req.oportunidadeId(), lojaId)
                .orElseThrow(() -> new IllegalArgumentException("Oportunidade não encontrada para esta loja"));

        Long veiculoId = req.veiculoId() != null ? req.veiculoId() : op.getVeiculoId();
        if (veiculoId == null) {
            throw new IllegalArgumentException("Veículo é obrigatório para criar proposta");
        }
        veiculoService.buscarDoTenant(veiculoId);

        Proposta p = new Proposta();
        p.setLojaId(lojaId);
        p.setOportunidadeId(op.getId());
        p.setClienteId(op.getClienteId());
        p.setVeiculoId(veiculoId);
        p.setUsuarioId(usuarioId);
        p.setValorProposto(req.valorProposto());
        p.setEntrada(req.entrada());
        p.setParcelas(req.parcelas() != null ? req.parcelas().shortValue() : null);
        p.setValorParcela(req.valorParcela());
        p.setCondicoes(req.condicoes());
        p.setCanalEnvio(req.canalEnvio() != null ? req.canalEnvio() : Proposta.CanalEnvio.WHATSAPP);
        p.setStatus(Proposta.Status.ENVIADA);
        p.setEnviadaEm(Instant.now());
        p.setTokenPublico(generateToken43());
        p.setValidadeAte(req.validadeAte());
        return propostaRepository.save(p);
    }

    @Transactional
    public Venda registrarVenda(RegistrarVendaRequest req, Long usuarioId) {
        Long lojaId = TenantContext.requireLojaId();
        Oportunidade op = oportunidadeRepository.findByIdAndLojaId(req.oportunidadeId(), lojaId)
                .orElseThrow(() -> new IllegalArgumentException("Oportunidade não encontrada para esta loja"));

        Long veiculoId = req.veiculoId() != null ? req.veiculoId() : op.getVeiculoId();
        if (veiculoId == null) {
            throw new IllegalArgumentException("Veículo é obrigatório para registrar venda");
        }
        veiculoService.atualizarStatusOuPreco(veiculoId, Veiculo.Status.VENDIDO, req.valorVenda(), "Venda concluída", usuarioId);

        etapaRepository.findFirstByLojaIdAndFunilIdAndTipoOrderByOrdemAsc(lojaId, op.getFunilId(), Etapa.Tipo.GANHA)
                .ifPresent(etapaGanha -> moverEtapa(op.getId(), etapaGanha.getId(), usuarioId));

        Venda venda = new Venda();
        venda.setLojaId(lojaId);
        venda.setVeiculoId(veiculoId);
        venda.setClienteId(op.getClienteId());
        venda.setOportunidadeId(op.getId());
        venda.setPropostaId(req.propostaId());
        venda.setVendedorUsuarioId(usuarioId);
        venda.setValorVenda(req.valorVenda());
        venda.setFormaPagamento(req.formaPagamento());
        venda.setDataVenda(req.dataVenda() != null ? req.dataVenda() : LocalDate.now());
        venda.setObservacoes(req.observacoes());
        return vendaRepository.save(venda);
    }

    private static String generateToken43() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); // 32 bytes -> 43 chars
    }

    public record KanbanResponse(Funil funil, List<Etapa> etapas, List<Oportunidade> oportunidades) {
    }

    public record CriarPropostaRequest(
            @NotNull Long oportunidadeId,
            Long veiculoId,
            @NotNull @DecimalMin("0.01") BigDecimal valorProposto,
            @DecimalMin("0.00") BigDecimal entrada,
            @Min(1) @Max(120) Integer parcelas,
            @DecimalMin("0.01") BigDecimal valorParcela,
            String condicoes,
            Proposta.CanalEnvio canalEnvio,
            LocalDate validadeAte
    ) {
    }

    public record RegistrarVendaRequest(
            @NotNull Long oportunidadeId,
            Long veiculoId,
            Long propostaId,
            @NotNull @DecimalMin("0.01") BigDecimal valorVenda,
            @NotBlank String formaPagamento,
            LocalDate dataVenda,
            String observacoes
    ) {
    }
}
