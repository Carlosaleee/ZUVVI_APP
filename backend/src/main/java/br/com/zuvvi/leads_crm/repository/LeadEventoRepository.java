package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.LeadEvento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeadEventoRepository extends JpaRepository<LeadEvento, Long> {
    List<LeadEvento> findAllByLojaIdAndLeadIdOrderByCriadoEmDesc(Long lojaId, Long leadId);
}
