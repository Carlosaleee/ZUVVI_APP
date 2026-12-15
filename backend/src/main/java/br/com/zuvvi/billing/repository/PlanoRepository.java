package br.com.zuvvi.billing.repository;

import br.com.zuvvi.billing.domain.Plano;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PlanoRepository extends JpaRepository<Plano, Long> {
    Optional<Plano> findByCodigo(String codigo);
}
