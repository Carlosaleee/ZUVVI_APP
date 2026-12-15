package br.com.zuvvi.estoque.repository;

import br.com.zuvvi.estoque.domain.FipeCache;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FipeCacheRepository extends JpaRepository<FipeCache, Long> {
    Optional<FipeCache> findFirstByCodigoFipeAndAnoModeloAndCombustivelOrderByMesReferenciaDesc(
            String codigoFipe,
            Integer anoModelo,
            String combustivel
    );

    Optional<FipeCache> findFirstByMarcaIgnoreCaseAndModeloIgnoreCaseAndAnoModeloOrderByMesReferenciaDesc(
            String marca,
            String modelo,
            Integer anoModelo
    );
}
