package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.Oportunidade;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OportunidadeRepository extends JpaRepository<Oportunidade, Long> {
    List<Oportunidade> findAllByLojaIdAndFunilIdOrderByCriadoEmDesc(Long lojaId, Long funilId);
    Optional<Oportunidade> findByIdAndLojaId(Long id, Long lojaId);
}
