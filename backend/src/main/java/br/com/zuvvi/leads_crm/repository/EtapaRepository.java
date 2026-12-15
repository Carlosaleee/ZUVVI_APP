package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.Etapa;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EtapaRepository extends JpaRepository<Etapa, Long> {
    List<Etapa> findAllByLojaIdAndFunilIdOrderByOrdemAsc(Long lojaId, Long funilId);
    Optional<Etapa> findByIdAndLojaId(Long id, Long lojaId);
    Optional<Etapa> findFirstByLojaIdAndFunilIdAndTipoOrderByOrdemAsc(Long lojaId, Long funilId, Etapa.Tipo tipo);
}
