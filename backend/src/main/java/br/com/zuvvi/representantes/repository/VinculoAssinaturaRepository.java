package br.com.zuvvi.representantes.repository;

import br.com.zuvvi.representantes.domain.VinculoAssinatura;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VinculoAssinaturaRepository extends JpaRepository<VinculoAssinatura, Long> {
    Optional<VinculoAssinatura> findByAssinaturaId(Long assinaturaId);
}
