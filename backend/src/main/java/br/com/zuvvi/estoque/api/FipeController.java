package br.com.zuvvi.estoque.api;

import br.com.zuvvi.estoque.domain.FipeCache;
import br.com.zuvvi.estoque.service.FipeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/public/fipe")
public class FipeController {

    private final FipeService fipeService;

    public FipeController(FipeService fipeService) {
        this.fipeService = fipeService;
    }

    @GetMapping("/referencia")
    public ResponseEntity<FipeReferenciaResponse> consultar(
            @RequestParam(required = false) String codigoFipe,
            @RequestParam(required = false) String marca,
            @RequestParam(required = false) String modelo,
            @RequestParam Integer anoModelo,
            @RequestParam(required = false, defaultValue = "FLEX") String combustivel
    ) {
        Optional<FipeCache> found = (codigoFipe != null && !codigoFipe.isBlank())
                ? fipeService.consultarReferencia(codigoFipe, anoModelo, combustivel)
                : Optional.empty();

        if (found.isEmpty() && marca != null && !marca.isBlank() && modelo != null && !modelo.isBlank()) {
            found = fipeService.consultarPorMarcaModelo(marca, modelo, anoModelo);
        }

        return found
                .map(c -> ResponseEntity.ok(new FipeReferenciaResponse(
                        c.getCodigoFipe(),
                        c.getMarca(),
                        c.getModelo(),
                        c.getAnoModelo(),
                        c.getValorFipe(),
                        c.getMesReferencia()
                )))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    public record FipeReferenciaResponse(
            String codigoFipe,
            String marca,
            String modelo,
            Short anoModelo,
            BigDecimal valorReferencia,
            String mesReferencia
    ) {
    }
}
