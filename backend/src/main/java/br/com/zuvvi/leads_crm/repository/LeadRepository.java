package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.Lead;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    List<Lead> findAllByLojaIdOrderByCriadoEmDesc(Long lojaId);
    Optional<Lead> findByIdAndLojaId(Long id, Long lojaId);
}
