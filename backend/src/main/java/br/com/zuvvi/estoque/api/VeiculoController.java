package br.com.zuvvi.estoque.api;

import br.com.zuvvi.estoque.domain.Veiculo;
import br.com.zuvvi.estoque.service.VeiculoService;
import br.com.zuvvi.shared.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/crm/veiculos")
public class VeiculoController {

    private final VeiculoService veiculoService;

    public VeiculoController(VeiculoService veiculoService) {
        this.veiculoService = veiculoService;
    }

    @PostMapping
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasAuthority('ESTOQUE_EDITAR')")
    public ResponseEntity<Veiculo> criar(
            @Valid @RequestBody VeiculoService.CriarVeiculoRequest request,
            @AuthenticationPrincipal JwtService.JwtClaims claims
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(veiculoService.criar(request, claims.usuarioId()));
    }

    @GetMapping
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR') or hasAuthority('ESTOQUE_VER')")
    public List<Veiculo> listar() {
        return veiculoService.listarDoTenant();
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasAuthority('ESTOQUE_EDITAR')")
    public Veiculo atualizarStatus(
            @PathVariable Long id,
            @RequestBody AtualizarStatusRequest request,
            @AuthenticationPrincipal JwtService.JwtClaims claims
    ) {
        return veiculoService.atualizarStatusOuPreco(
                id,
                request.status(),
                request.precoVenda(),
                request.motivo(),
                claims.usuarioId()
        );
    }

    public record AtualizarStatusRequest(
            Veiculo.Status status,
            BigDecimal precoVenda,
            String motivo
    ) {
    }
}
