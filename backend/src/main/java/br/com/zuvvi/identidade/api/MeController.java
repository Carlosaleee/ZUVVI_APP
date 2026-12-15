package br.com.zuvvi.identidade.api;

import br.com.zuvvi.shared.security.JwtService;
import br.com.zuvvi.shared.tenancy.TenantContext;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class MeController {

    @GetMapping("/auth/me")
    public Map<String, Object> me(@AuthenticationPrincipal JwtService.JwtClaims claims) {
        return Map.of(
                "usuarioId", claims.usuarioId(),
                "email", claims.email(),
                "tipo", claims.tipo(),
                "lojaId", claims.lojaId() != null ? claims.lojaId() : 0L,
                "tenantContextLojaId", TenantContext.getLojaId() != null ? TenantContext.getLojaId() : 0L,
                "roles", claims.roles(),
                "permissions", claims.permissions()
        );
    }

    @GetMapping("/tenant/context")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR')")
    public Map<String, Object> tenantContext() {
        return Map.of("lojaId", TenantContext.requireLojaId());
    }
}
