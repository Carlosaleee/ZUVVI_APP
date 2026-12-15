package br.com.zuvvi.estoque.service;

import br.com.zuvvi.estoque.domain.FipeCache;
import br.com.zuvvi.estoque.repository.FipeCacheRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

@Service
public class FipeService {

    private final FipeCacheRepository fipeCacheRepository;

    public FipeService(FipeCacheRepository fipeCacheRepository) {
        this.fipeCacheRepository = fipeCacheRepository;
    }

    @Transactional(readOnly = true)
    public Optional<FipeCache> consultarReferencia(String codigoFipe, Integer anoModelo, String combustivel) {
        return fipeCacheRepository.findFirstByCodigoFipeAndAnoModeloAndCombustivelOrderByMesReferenciaDesc(
                codigoFipe, anoModelo, combustivel
        );
    }

    @Transactional(readOnly = true)
    public Optional<FipeCache> consultarPorMarcaModelo(String marca, String modelo, Integer anoModelo) {
        return fipeCacheRepository.findFirstByMarcaIgnoreCaseAndModeloIgnoreCaseAndAnoModeloOrderByMesReferenciaDesc(
                marca, modelo, anoModelo
        );
    }

    @Transactional
    public FipeCache salvarCache(
            String codigoFipe,
            FipeCache.TipoVeiculo tipo,
            String marca,
            String modelo,
            Integer anoModelo,
            String combustivel,
            String mesReferencia,
            BigDecimal valorFipe
    ) {
        FipeCache cache = new FipeCache();
        cache.setCodigoFipe(codigoFipe);
        cache.setTipoVeiculo(tipo);
        cache.setMarca(marca);
        cache.setModelo(modelo);
        cache.setAnoModelo(anoModelo.shortValue());
        cache.setCombustivel(combustivel);
        cache.setMesReferencia(mesReferencia);
        cache.setValorFipe(valorFipe);
        return fipeCacheRepository.save(cache);
    }
}
