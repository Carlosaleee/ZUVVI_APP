package br.com.zuvvi.estoque.api;

import br.com.zuvvi.estoque.domain.FipeCache;
import br.com.zuvvi.estoque.service.FipeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/fipe")
public class FipeController {

    private final FipeService fipeService;

    public FipeController(FipeService fipeService) {
        this.fipeService = fipeService;
    }

    @GetMapping("/referencia")
    public ResponseEntity<FipeCache> consultar(
            @RequestParam String codigoFipe,
            @RequestParam Integer anoModelo,
            @RequestParam String combustivel
    ) {
        return fipeService.consultarReferencia(codigoFipe, anoModelo, combustivel)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
