package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.Funil;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FunilRepository extends JpaRepository<Funil, Long> {
    Optional<Funil> findFirstByLojaIdAndPadraoTrueOrderByIdAsc(Long lojaId);
}
