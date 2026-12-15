package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.OportunidadeHistorico;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OportunidadeHistoricoRepository extends JpaRepository<OportunidadeHistorico, Long> {
    List<OportunidadeHistorico> findAllByLojaIdAndOportunidadeIdOrderByCriadoEmDesc(Long lojaId, Long oportunidadeId);
}
