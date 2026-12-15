package br.com.zuvvi.billing.repository;

import br.com.zuvvi.billing.domain.Fatura;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FaturaRepository extends JpaRepository<Fatura, Long> {
    Optional<Fatura> findByAssinaturaIdAndNumeroParcela(Long assinaturaId, Integer numeroParcela);
}
