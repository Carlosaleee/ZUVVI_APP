package br.com.zuvvi.identidade.repository;

import br.com.zuvvi.identidade.domain.Loja;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LojaRepository extends JpaRepository<Loja, Long> {
    boolean existsByCnpj(String cnpj);
    boolean existsBySlug(String slug);
}
