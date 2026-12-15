package br.com.zuvvi.representantes.repository;

import br.com.zuvvi.representantes.domain.Representante;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RepresentanteRepository extends JpaRepository<Representante, Long> {
    Optional<Representante> findByCodigoIndicacaoIgnoreCase(String codigoIndicacao);
    Optional<Representante> findByUsuarioId(Long usuarioId);
}
