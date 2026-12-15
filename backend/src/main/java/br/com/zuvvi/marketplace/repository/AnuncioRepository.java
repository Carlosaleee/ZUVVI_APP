package br.com.zuvvi.marketplace.repository;

import br.com.zuvvi.marketplace.domain.Anuncio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AnuncioRepository extends JpaRepository<Anuncio, Long> {

    @Query("""
            SELECT COUNT(a) FROM Anuncio a
            WHERE a.lojaId = :lojaId
              AND a.status IN ('ATIVO', 'EM_MODERACAO', 'RESERVADO')
            """)
    long countActiveByLojaId(@Param("lojaId") Long lojaId);

    boolean existsBySlug(String slug);

    List<Anuncio> findAllByLojaIdOrderByCriadoEmDesc(Long lojaId);

    List<Anuncio> findAllByAnuncianteUsuarioIdOrderByCriadoEmDesc(Long anuncianteUsuarioId);

    // Cross-tenant public queries (explicitly scoped to ATIVO)
    List<Anuncio> findTop30ByStatusOrderByPublicadoEmDesc(Anuncio.Status status);

    Optional<Anuncio> findBySlugAndStatus(String slug, Anuncio.Status status);
}
