package br.com.zuvvi.representantes.repository;

import br.com.zuvvi.representantes.domain.RegraComissao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RegraComissaoRepository extends JpaRepository<RegraComissao, Long> {
    Optional<RegraComissao> findFirstByAtivaTrueOrderByVersaoDesc();
}
