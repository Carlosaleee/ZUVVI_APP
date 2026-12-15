package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.Proposta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PropostaRepository extends JpaRepository<Proposta, Long> {
    List<Proposta> findAllByLojaIdOrderByCriadoEmDesc(Long lojaId);
    Optional<Proposta> findByIdAndLojaId(Long id, Long lojaId);
}
