package br.com.zuvvi.representantes.api;

import br.com.zuvvi.representantes.domain.Representante;
import br.com.zuvvi.representantes.service.ComissaoService;
import br.com.zuvvi.shared.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
public class RepresentanteController {

    private final ComissaoService comissaoService;

    public RepresentanteController(ComissaoService comissaoService) {
        this.comissaoService = comissaoService;
    }

    @PostMapping("/api/v1/public/representantes/cadastro")
    public ResponseEntity<Representante> cadastrar(@Valid @RequestBody ComissaoService.CadastroRepresentanteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(comissaoService.cadastrarRepresentante(request));
    }

    @GetMapping("/api/v1/representante/extrato")
    @PreAuthorize("hasRole('REPRESENTANTE')")
    public ComissaoService.ExtratoRepresentanteResponse extrato(@AuthenticationPrincipal JwtService.JwtClaims claims) {
        return comissaoService.obterExtratoPorUsuario(claims.usuarioId());
    }
}
