package br.com.zuvvi.estoque.repository;

import br.com.zuvvi.estoque.domain.VeiculoStatusHist;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VeiculoStatusHistRepository extends JpaRepository<VeiculoStatusHist, Long> {
    List<VeiculoStatusHist> findAllByLojaIdAndVeiculoIdOrderByCriadoEmDesc(Long lojaId, Long veiculoId);
}
