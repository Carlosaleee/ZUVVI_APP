package br.com.zuvvi.identidade.repository;

import br.com.zuvvi.identidade.domain.Consentimento;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConsentimentoRepository extends JpaRepository<Consentimento, Long> {
}
