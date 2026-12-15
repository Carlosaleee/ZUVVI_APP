package br.com.zuvvi.marketplace.api;

import br.com.zuvvi.marketplace.domain.Anuncio;
import br.com.zuvvi.marketplace.service.AnuncioService;
import br.com.zuvvi.shared.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/particular/anuncios")
public class AnuncioParticularController {

    private final AnuncioService anuncioService;

    public AnuncioParticularController(AnuncioService anuncioService) {
        this.anuncioService = anuncioService;
    }

    @PostMapping
    public ResponseEntity<Anuncio> publicar(
            @Valid @RequestBody PublicarRequest request,
            @AuthenticationPrincipal JwtService.JwtClaims claims
    ) {
        Anuncio created = anuncioService.publicarAnuncioParticular(
                new AnuncioService.PublicarParticularRequest(
                        request.marca(),
                        request.modelo(),
                        request.versao(),
                        request.anoFabricacao(),
                        request.anoModelo(),
                        request.km() != null ? request.km() : 0,
                        request.cambio(),
                        request.combustivel(),
                        request.preco(),
                        request.cidade(),
                        request.uf(),
                        request.descricao()
                ),
                claims.usuarioId()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<Anuncio> listar(@AuthenticationPrincipal JwtService.JwtClaims claims) {
        return anuncioService.listarDoAnunciante(claims.usuarioId());
    }

    public record PublicarRequest(
            @NotBlank String marca,
            @NotBlank String modelo,
            String versao,
            @NotNull @Min(1950) Integer anoFabricacao,
            @NotNull @Min(1950) Integer anoModelo,
            @Min(0) Integer km,
            @NotBlank String cambio,
            @NotBlank String combustivel,
            @NotNull @DecimalMin("0.01") BigDecimal preco,
            @NotBlank String cidade,
            @NotBlank @Size(min = 2, max = 2) String uf,
            String descricao
    ) {
    }
}
