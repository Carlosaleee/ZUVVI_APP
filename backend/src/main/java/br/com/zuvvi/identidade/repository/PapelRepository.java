package br.com.zuvvi.identidade.repository;

import br.com.zuvvi.identidade.domain.Papel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PapelRepository extends JpaRepository<Papel, Long> {
    Optional<Papel> findFirstByLojaIdIsNullAndCodigo(String codigo);
}
