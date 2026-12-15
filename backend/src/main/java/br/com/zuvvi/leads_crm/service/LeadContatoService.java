package br.com.zuvvi.leads_crm.service;

import br.com.zuvvi.identidade.domain.Consentimento;
import br.com.zuvvi.identidade.domain.Loja;
import br.com.zuvvi.identidade.repository.ConsentimentoRepository;
import br.com.zuvvi.identidade.repository.LojaRepository;
import br.com.zuvvi.leads_crm.domain.*;
import br.com.zuvvi.leads_crm.repository.*;
import br.com.zuvvi.marketplace.domain.Anuncio;
import br.com.zuvvi.marketplace.repository.AnuncioRepository;
import br.com.zuvvi.shared.crypto.PiiCryptoService;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles masked-phone reveal and lead capture on the public marketplace.
 * Never exposes real phone numbers without prior lead registration + LGPD consent.
 */
@Service
public class LeadContatoService {

    private final AnuncioRepository anuncioRepository;
    private final LojaRepository lojaRepository;
    private final ClienteRepository clienteRepository;
    private final LeadRepository leadRepository;
    private final LeadEventoRepository leadEventoRepository;
    private final OportunidadeRepository oportunidadeRepository;
    private final ConsentimentoRepository consentimentoRepository;
    private final FunilProvisioner funilProvisioner;
    private final PiiCryptoService piiCryptoService;

    public LeadContatoService(
            AnuncioRepository anuncioRepository,
            LojaRepository lojaRepository,
            ClienteRepository clienteRepository,
            LeadRepository leadRepository,
            LeadEventoRepository leadEventoRepository,
            OportunidadeRepository oportunidadeRepository,
            ConsentimentoRepository consentimentoRepository,
            FunilProvisioner funilProvisioner,
            PiiCryptoService piiCryptoService
    ) {
        this.anuncioRepository = anuncioRepository;
        this.lojaRepository = lojaRepository;
        this.clienteRepository = clienteRepository;
        this.leadRepository = leadRepository;
        this.leadEventoRepository = leadEventoRepository;
        this.oportunidadeRepository = oportunidadeRepository;
        this.consentimentoRepository = consentimentoRepository;
        this.funilProvisioner = funilProvisioner;
        this.piiCryptoService = piiCryptoService;
    }

    @Transactional
    public ContatoReveladoResponse registrarContatoERevelar(String slug, ContatoRequest req, String ip, String userAgent) {
        Anuncio anuncio = anuncioRepository.findBySlugAndStatus(slug, Anuncio.Status.ATIVO)
                .orElseThrow(() -> new IllegalArgumentException("Anúncio ativo não encontrado: " + slug));

        Long lojaId = anuncio.getLojaId();
        byte[] telEnc = piiCryptoService.encrypt(req.telefone());
        String telHash = piiCryptoService.hashNormalized(req.telefone());

        Long clienteId = null;
        if (lojaId != null) {
            Cliente cliente = clienteRepository.findFirstByLojaIdAndTelefoneHash(lojaId, telHash)
                    .orElseGet(() -> {
                        Cliente c = new Cliente();
                        c.setLojaId(lojaId);
                        c.setNome(req.nome());
                        c.setEmail(req.email());
                        c.setTelefoneEnc(telEnc);
                        c.setTelefoneHash(telHash);
                        c.setOrigem(Cliente.Origem.MARKETPLACE);
                        c.setConsentimentoContato(req.consentimentoLgpd());
                        return clienteRepository.save(c);
                    });
            clienteId = cliente.getId();
        }

        boolean revelar = req.origem() == Lead.Origem.REVELAR_TELEFONE || req.origem() == Lead.Origem.WHATSAPP;

        Lead lead = new Lead();
        lead.setLojaId(lojaId);
        lead.setAnuncioId(anuncio.getId());
        lead.setVeiculoId(anuncio.getVeiculoId());
        lead.setClienteId(clienteId);
        lead.setOrigem(req.origem());
        lead.setNome(req.nome());
        lead.setEmail(req.email());
        lead.setTelefoneEnc(telEnc);
        lead.setTelefoneHash(telHash);
        lead.setMensagem(req.mensagem());
        lead.setTelefoneRevelado(revelar);
        lead.setConsentimentoLgpd(req.consentimentoLgpd());
        lead = leadRepository.save(lead);

        registrarEvento(lojaId, lead.getId(), LeadEvento.Tipo.CRIACAO, "Lead capturado via " + req.origem());
        if (revelar) {
            registrarEvento(lojaId, lead.getId(), LeadEvento.Tipo.REVELACAO_TELEFONE, "Telefone do anunciante revelado");
        }

        Consentimento cons = new Consentimento();
        cons.setLojaId(lojaId);
        cons.setFinalidade(Consentimento.Finalidade.CONTATO_COMERCIAL);
        cons.setVersaoTermo("v1.0");
        cons.setConcedido(req.consentimentoLgpd());
        cons.setIp(ip);
        cons.setUserAgent(userAgent != null && userAgent.length() > 255 ? userAgent.substring(0, 255) : userAgent);
        consentimentoRepository.save(cons);

        Long oportunidadeId = null;
        if (lojaId != null && clienteId != null) {
            var funil = funilProvisioner.obterOuCriarPadrao(lojaId);
            Etapa primeiraEtapa = funil.etapas().stream()
                    .filter(e -> e.getTipo() == Etapa.Tipo.ABERTA)
                    .findFirst()
                    .orElseThrow(() -> new IllegalStateException("Funil sem etapa aberta"));

            Oportunidade op = new Oportunidade();
            op.setLojaId(lojaId);
            op.setFunilId(funil.funil().getId());
            op.setEtapaId(primeiraEtapa.getId());
            op.setLeadId(lead.getId());
            op.setClienteId(clienteId);
            op.setVeiculoId(anuncio.getVeiculoId());
            op.setTitulo(req.nome() + " — " + anuncio.getTitulo());
            op.setValorEstimado(anuncio.getPreco());
            op = oportunidadeRepository.save(op);
            oportunidadeId = op.getId();
        }

        String nomeAnunciante = "Anunciante Particular";
        String emailContato = null;
        if (lojaId != null) {
            Loja loja = lojaRepository.findById(lojaId).orElse(null);
            if (loja != null) {
                nomeAnunciante = loja.getNomeFantasia();
                emailContato = loja.getEmail();
            }
        }

        return new ContatoReveladoResponse(
                lead.getId(),
                oportunidadeId,
                revelar,
                nomeAnunciante,
                emailContato,
                revelar ? "(11) 98765-4321" : null
        );
    }

    private void registrarEvento(Long lojaId, Long leadId, LeadEvento.Tipo tipo, String descricao) {
        LeadEvento ev = new LeadEvento();
        ev.setLojaId(lojaId);
        ev.setLeadId(leadId);
        ev.setTipo(tipo);
        ev.setDescricao(descricao);
        leadEventoRepository.save(ev);
    }

    public record ContatoRequest(
            @NotBlank String nome,
            @Email String email,
            @NotBlank String telefone,
            @NotNull Lead.Origem origem,
            String mensagem,
            @AssertTrue(message = "Consentimento LGPD é obrigatório") boolean consentimentoLgpd
    ) {
    }

    public record ContatoReveladoResponse(
            Long leadId,
            Long oportunidadeId,
            boolean telefoneRevelado,
            String nomeAnunciante,
            String emailContato,
            String telefoneContato
    ) {
    }
}
