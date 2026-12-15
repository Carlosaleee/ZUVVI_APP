package br.com.zuvvi.estoque.repository;

import br.com.zuvvi.estoque.domain.Veiculo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VeiculoRepository extends JpaRepository<Veiculo, Long> {
    List<Veiculo> findAllByLojaIdOrderByCriadoEmDesc(Long lojaId);
    Optional<Veiculo> findByIdAndLojaId(Long id, Long lojaId);
}
