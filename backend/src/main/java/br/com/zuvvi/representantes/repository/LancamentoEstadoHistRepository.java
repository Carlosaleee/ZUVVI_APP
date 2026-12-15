package br.com.zuvvi.representantes.repository;

import br.com.zuvvi.representantes.domain.LancamentoEstadoHist;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LancamentoEstadoHistRepository extends JpaRepository<LancamentoEstadoHist, Long> {
}
