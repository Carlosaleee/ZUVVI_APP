package br.com.zuvvi.representantes.service;

import br.com.zuvvi.billing.event.BillingEvents.*;
import br.com.zuvvi.identidade.domain.Papel;
import br.com.zuvvi.identidade.domain.Usuario;
import br.com.zuvvi.identidade.domain.UsuarioPapel;
import br.com.zuvvi.identidade.repository.PapelRepository;
import br.com.zuvvi.identidade.repository.UsuarioPapelRepository;
import br.com.zuvvi.identidade.repository.UsuarioRepository;
import br.com.zuvvi.representantes.domain.*;
import br.com.zuvvi.representantes.repository.*;
import br.com.zuvvi.shared.crypto.PiiCryptoService;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

@Service
public class ComissaoService {

    private static final BigDecimal CEM = new BigDecimal("100");

    private final RepresentanteRepository representanteRepository;
    private final RegraComissaoRepository regraComissaoRepository;
    private final VinculoAssinaturaRepository vinculoAssinaturaRepository;
    private final LancamentoComissaoRepository lancamentoRepository;
    private final LancamentoEstadoHistRepository histRepository;
    private final UsuarioRepository usuarioRepository;
    private final PapelRepository papelRepository;
    private final UsuarioPapelRepository usuarioPapelRepository;
    private final PasswordEncoder passwordEncoder;
    private final PiiCryptoService piiCryptoService;

    public ComissaoService(
            RepresentanteRepository representanteRepository,
            RegraComissaoRepository regraComissaoRepository,
            VinculoAssinaturaRepository vinculoAssinaturaRepository,
            LancamentoComissaoRepository lancamentoRepository,
            LancamentoEstadoHistRepository histRepository,
            UsuarioRepository usuarioRepository,
            PapelRepository papelRepository,
            UsuarioPapelRepository usuarioPapelRepository,
            PasswordEncoder passwordEncoder,
            PiiCryptoService piiCryptoService
    ) {
        this.representanteRepository = representanteRepository;
        this.regraComissaoRepository = regraComissaoRepository;
        this.vinculoAssinaturaRepository = vinculoAssinaturaRepository;
        this.lancamentoRepository = lancamentoRepository;
        this.histRepository = histRepository;
        this.usuarioRepository = usuarioRepository;
        this.papelRepository = papelRepository;
        this.usuarioPapelRepository = usuarioPapelRepository;
        this.passwordEncoder = passwordEncoder;
        this.piiCryptoService = piiCryptoService;
    }

    @Transactional
    public Representante cadastrarRepresentante(CadastroRepresentanteRequest req) {
        if (usuarioRepository.existsByEmailIgnoreCase(req.email())) {
            throw new IllegalStateException("E-mail já cadastrado");
        }
        String codigo = req.codigoIndicacao().trim().toUpperCase(Locale.ROOT);
        if (representanteRepository.findByCodigoIndicacaoIgnoreCase(codigo).isPresent()) {
            throw new IllegalStateException("Código de indicação já utilizado");
        }

        Usuario u = new Usuario();
        u.setTipo(Usuario.Tipo.REPRESENTANTE);
        u.setNome(req.nome());
        u.setEmail(req.email().toLowerCase(Locale.ROOT));
        u.setSenhaHash(passwordEncoder.encode(req.senha()));
        u.setStatus(Usuario.Status.ATIVO);
        u = usuarioRepository.save(u);

        Papel papelRep = papelRepository.findFirstByLojaIdIsNullAndCodigo("REPRESENTANTE")
                .orElseThrow(() -> new IllegalStateException("Papel REPRESENTANTE não encontrado"));

        UsuarioPapel up = new UsuarioPapel();
        up.setUsuarioId(u.getId());
        up.setPapel(papelRep);
        up.setConcedidoPorUsuarioId(u.getId());
        usuarioPapelRepository.save(up);

        Representante rep = new Representante();
        rep.setUsuarioId(u.getId());
        rep.setCodigoIndicacao(codigo);
        rep.setNome(req.nome());
        rep.setTipoPessoa(req.tipoPessoa());
        rep.setDocumentoHash(piiCryptoService.hashNormalized(req.documento()));
        rep.setStatusFiscal(Representante.StatusFiscal.REGULAR);
        rep.setStatus(Representante.Status.ATIVO);
        return representanteRepository.save(rep);
    }

    @Transactional
    public void vincularAssinatura(AssinaturaCriadaEvent ev) {
        Representante rep = representanteRepository.findByCodigoIndicacaoIgnoreCase(ev.codigoIndicacao())
                .orElseThrow(() -> new IllegalArgumentException("Representante não encontrado: " + ev.codigoIndicacao()));

        RegraComissao regra = regraComissaoRepository.findFirstByAtivaTrueOrderByVersaoDesc()
                .orElseThrow(() -> new IllegalStateException("Nenhuma regra de comissão ativa configurada"));

        VinculoAssinatura vinculo = new VinculoAssinatura();
        vinculo.setLojaId(ev.lojaId());
        vinculo.setRepresentanteId(rep.getId());
        vinculo.setAssinaturaId(ev.assinaturaId());
        vinculo.setRegraComissaoId(regra.getId());
        vinculo.setFormaAtribuicao(VinculoAssinatura.FormaAtribuicao.valueOf(ev.formaAtribuicao()));
        vinculoAssinaturaRepository.save(vinculo);
    }

    @Transactional
    public void processarPagamentoConfirmado(PagamentoConfirmadoEvent ev) {
        var vinculoOpt = vinculoAssinaturaRepository.findByAssinaturaId(ev.assinaturaId());
        if (vinculoOpt.isEmpty()) {
            return;
        }
        VinculoAssinatura vinculo = vinculoOpt.get();
        RegraComissao regra = regraComissaoRepository.findById(vinculo.getRegraComissaoId())
                .orElseThrow(() -> new IllegalStateException("Regra de comissão não encontrada"));

        // Teto de parcelas (ex.: 13ª em diante não gera comissão — sem comissão vitalícia)
        if (ev.numeroParcela() > regra.getTetoParcelas()) {
            return;
        }

        BigDecimal percentual = ev.numeroParcela() == 1
                ? regra.getPercentualPrimeira()
                : regra.getPercentualDemais();

        BigDecimal base = regra.getBaseCalculo() == RegraComissao.BaseCalculo.VALOR_LIQUIDO
                ? ev.valorLiquido()
                : ev.valorBruto();

        BigDecimal valorComissao = base.multiply(percentual)
                .divide(CEM, 2, RoundingMode.HALF_UP);

        LancamentoComissao lanc = new LancamentoComissao();
        lanc.setRepresentanteId(vinculo.getRepresentanteId());
        lanc.setVinculoId(vinculo.getId());
        lanc.setPagamentoId(ev.pagamentoId());
        lanc.setRegraComissaoId(regra.getId());
        lanc.setNumeroParcela((short) ev.numeroParcela());
        lanc.setTipo(LancamentoComissao.Tipo.CREDITO);
        lanc.setValorBase(base);
        lanc.setPercentual(percentual);
        lanc.setValor(valorComissao);
        lanc.setEstadoAtual(LancamentoComissao.Estado.A_LIBERAR);
        lanc.setLiberarEm(ev.pagoEm().plus(regra.getDiasCarencia(), ChronoUnit.DAYS));
        lanc = lancamentoRepository.save(lanc);

        registrarHistorico(lanc.getId(), LancamentoComissao.Estado.A_LIBERAR, "Comissão gerada por pagamento confirmado");
    }

    @Transactional
    public void processarPagamentoEstornado(PagamentoEstornadoEvent ev) {
        List<LancamentoComissao> creditos = lancamentoRepository.findAllByPagamentoIdAndTipo(
                ev.pagamentoId(), LancamentoComissao.Tipo.CREDITO
        );

        for (LancamentoComissao original : creditos) {
            if (lancamentoRepository.existsByLancamentoOrigemIdAndTipo(original.getId(), LancamentoComissao.Tipo.REVERSAO)) {
                continue;
            }
            LancamentoComissao reversao = new LancamentoComissao();
            reversao.setRepresentanteId(original.getRepresentanteId());
            reversao.setVinculoId(original.getVinculoId());
            reversao.setPagamentoId(original.getPagamentoId());
            reversao.setRegraComissaoId(original.getRegraComissaoId());
            reversao.setLancamentoOrigemId(original.getId());
            reversao.setNumeroParcela(original.getNumeroParcela());
            reversao.setTipo(LancamentoComissao.Tipo.REVERSAO);
            reversao.setValorBase(original.getValorBase());
            reversao.setPercentual(original.getPercentual());
            reversao.setValor(original.getValor().negate());
            reversao.setEstadoAtual(LancamentoComissao.Estado.REVERTIDO);
            reversao = lancamentoRepository.save(reversao);

            registrarHistorico(reversao.getId(), LancamentoComissao.Estado.REVERTIDO, "Reversão por " + ev.motivo());
        }
    }

    @Transactional(readOnly = true)
    public ExtratoRepresentanteResponse obterExtratoPorUsuario(Long usuarioId) {
        Representante rep = representanteRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Representante não encontrado para o usuário"));

        List<LancamentoComissao> lancamentos = lancamentoRepository.findAllByRepresentanteIdOrderByCriadoEmDesc(rep.getId());

        BigDecimal aLiberar = BigDecimal.ZERO;
        BigDecimal disponivel = BigDecimal.ZERO;
        BigDecimal pago = BigDecimal.ZERO;
        BigDecimal revertido = BigDecimal.ZERO;
        BigDecimal saldoLiquido = BigDecimal.ZERO;

        for (LancamentoComissao l : lancamentos) {
            saldoLiquido = saldoLiquido.add(l.getValor());
            switch (l.getEstadoAtual()) {
                case A_LIBERAR -> aLiberar = aLiberar.add(l.getValor());
                case DISPONIVEL -> disponivel = disponivel.add(l.getValor());
                case PAGO -> pago = pago.add(l.getValor());
                case REVERTIDO -> revertido = revertido.add(l.getValor());
                default -> { }
            }
        }

        return new ExtratoRepresentanteResponse(
                rep.getCodigoIndicacao(),
                rep.getNome(),
                rep.getStatusFiscal().name(),
                aLiberar,
                disponivel,
                pago,
                revertido,
                saldoLiquido,
                lancamentos
        );
    }

    private void registrarHistorico(Long lancamentoId, LancamentoComissao.Estado estado, String motivo) {
        LancamentoEstadoHist h = new LancamentoEstadoHist();
        h.setLancamentoId(lancamentoId);
        h.setEstado(estado);
        h.setMotivo(motivo);
        histRepository.save(h);
    }

    public record CadastroRepresentanteRequest(
            @NotBlank @Size(max = 150) String nome,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 100) String senha,
            @NotBlank @Size(max = 20) String codigoIndicacao,
            @NotNull Representante.TipoPessoa tipoPessoa,
            @NotBlank String documento
    ) {
    }

    public record ExtratoRepresentanteResponse(
            String codigoIndicacao,
            String nome,
            String statusFiscal,
            BigDecimal totalALiberar,
            BigDecimal totalDisponivel,
            BigDecimal totalPago,
            BigDecimal totalRevertido,
            BigDecimal saldoLiquido,
            List<LancamentoComissao> lancamentos
    ) {
    }
}
