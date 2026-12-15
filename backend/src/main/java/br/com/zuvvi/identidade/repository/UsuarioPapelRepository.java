package br.com.zuvvi.identidade.repository;

import br.com.zuvvi.identidade.domain.UsuarioPapel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UsuarioPapelRepository extends JpaRepository<UsuarioPapel, Long> {

    @Query("""
            SELECT up FROM UsuarioPapel up
            JOIN FETCH up.papel p
            LEFT JOIN FETCH p.permissoes
            WHERE up.usuarioId = :usuarioId
            """)
    List<UsuarioPapel> findAllWithPapelAndPermissoesByUsuarioId(@Param("usuarioId") Long usuarioId);
}
