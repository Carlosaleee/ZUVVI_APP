package br.com.zuvvi.identidade.repository;

import br.com.zuvvi.identidade.domain.Sessao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SessaoRepository extends JpaRepository<Sessao, Long> {
    Optional<Sessao> findByRefreshTokenHash(String refreshTokenHash);
}
