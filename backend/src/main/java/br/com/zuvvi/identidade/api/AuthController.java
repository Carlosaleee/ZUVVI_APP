package br.com.zuvvi.identidade.api;

import br.com.zuvvi.identidade.api.AuthDtos.*;
import br.com.zuvvi.identidade.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/cadastro/loja")
    public ResponseEntity<AuthResponse> cadastrarLoja(
            @Valid @RequestBody CadastroLojaRequest request,
            HttpServletRequest httpRequest
    ) {
        var response = authService.cadastrarLoja(request, clientIp(httpRequest), userAgent(httpRequest));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/cadastro/particular")
    public ResponseEntity<AuthResponse> cadastrarParticular(
            @Valid @RequestBody CadastroParticularRequest request,
            HttpServletRequest httpRequest
    ) {
        var response = authService.cadastrarParticular(request, clientIp(httpRequest), userAgent(httpRequest));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        return authService.login(request, clientIp(httpRequest), userAgent(httpRequest));
    }

    @PostMapping("/refresh")
    public AuthResponse refresh(
            @Valid @RequestBody RefreshRequest request,
            HttpServletRequest httpRequest
    ) {
        return authService.refresh(request, clientIp(httpRequest), userAgent(httpRequest));
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(
            @Valid @RequestBody RefreshRequest request,
            HttpServletRequest httpRequest
    ) {
        authService.logout(request, clientIp(httpRequest), userAgent(httpRequest));
    }

    private static String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private static String userAgent(HttpServletRequest request) {
        return request.getHeader("User-Agent");
    }
}
