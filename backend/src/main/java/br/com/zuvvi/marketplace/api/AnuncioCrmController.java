package br.com.zuvvi.marketplace.api;

import br.com.zuvvi.marketplace.domain.Anuncio;
import br.com.zuvvi.marketplace.service.AnuncioService;
import br.com.zuvvi.shared.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/crm/anuncios")
public class AnuncioCrmController {

    private final AnuncioService anuncioService;

    public AnuncioCrmController(AnuncioService anuncioService) {
        this.anuncioService = anuncioService;
    }

    @PostMapping("/publicar")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasAuthority('ANUNCIO_PUBLICAR')")
    public ResponseEntity<Anuncio> publicar(
            @Valid @RequestBody PublicarAnuncioRequest request,
            @AuthenticationPrincipal JwtService.JwtClaims claims
    ) {
        Anuncio created = anuncioService.publicarAnuncioLoja(
                request.veiculoId(),
                request.precoOverride(),
                claims.usuarioId()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/uso")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR')")
    public AnuncioService.UsoAnunciosResumo uso() {
        return anuncioService.consultarUsoDoTenant();
    }

    @GetMapping
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR')")
    public List<Anuncio> listar() {
        return anuncioService.listarDoTenant();
    }

    public record PublicarAnuncioRequest(
            @NotNull Long veiculoId,
            @DecimalMin("0.01") BigDecimal precoOverride
    ) {
    }
}
