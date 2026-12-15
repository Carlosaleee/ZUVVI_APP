package br.com.zuvvi.leads_crm.service;

import br.com.zuvvi.leads_crm.domain.Etapa;
import br.com.zuvvi.leads_crm.domain.Funil;
import br.com.zuvvi.leads_crm.repository.EtapaRepository;
import br.com.zuvvi.leads_crm.repository.FunilRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Ensures every store has a default Kanban funnel with 5 standard stages.
 */
@Service
public class FunilProvisioner {

    private final FunilRepository funilRepository;
    private final EtapaRepository etapaRepository;

    public FunilProvisioner(FunilRepository funilRepository, EtapaRepository etapaRepository) {
        this.funilRepository = funilRepository;
        this.etapaRepository = etapaRepository;
    }

    @Transactional
    public FunilComEtapas obterOuCriarPadrao(Long lojaId) {
        Funil funil = funilRepository.findFirstByLojaIdAndPadraoTrueOrderByIdAsc(lojaId)
                .orElseGet(() -> criarFunilPadrao(lojaId));
        List<Etapa> etapas = etapaRepository.findAllByLojaIdAndFunilIdOrderByOrdemAsc(lojaId, funil.getId());
        return new FunilComEtapas(funil, etapas);
    }

    private Funil criarFunilPadrao(Long lojaId) {
        Funil funil = new Funil();
        funil.setLojaId(lojaId);
        funil.setNome("Funil Padrão");
        funil.setPadrao(true);
        funil = funilRepository.save(funil);

        criarEtapa(lojaId, funil.getId(), "Novo", (short) 1, Etapa.Tipo.ABERTA, "#3E7BFA");
        criarEtapa(lojaId, funil.getId(), "Em contato", (short) 2, Etapa.Tipo.ABERTA, "#F5622D");
        criarEtapa(lojaId, funil.getId(), "Proposta", (short) 3, Etapa.Tipo.ABERTA, "#F2B230");
        criarEtapa(lojaId, funil.getId(), "Fechado", (short) 4, Etapa.Tipo.GANHA, "#1FB784");
        criarEtapa(lojaId, funil.getId(), "Perdido", (short) 5, Etapa.Tipo.PERDIDA, "#5B7099");
        return funil;
    }

    private void criarEtapa(Long lojaId, Long funilId, String nome, short ordem, Etapa.Tipo tipo, String corHex) {
        Etapa e = new Etapa();
        e.setLojaId(lojaId);
        e.setFunilId(funilId);
        e.setNome(nome);
        e.setOrdem(ordem);
        e.setTipo(tipo);
        e.setCorHex(corHex);
        etapaRepository.save(e);
    }

    public record FunilComEtapas(Funil funil, List<Etapa> etapas) {
    }
}
