package br.com.zuvvi.identidade.api;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record CadastroLojaRequest(
            @NotBlank @Size(max = 180) String razaoSocial,
            @NotBlank @Size(max = 150) String nomeFantasia,
            @NotBlank @Pattern(regexp = "\\d{14}", message = "CNPJ deve conter 14 dígitos numéricos") String cnpj,
            @NotBlank @Email @Size(max = 255) String emailLoja,
            @NotBlank @Size(max = 100) String cidade,
            @NotBlank @Size(min = 2, max = 2) String uf,
            BigDecimal latitude,
            BigDecimal longitude,
            @NotBlank @Size(max = 150) String nomeResponsavel,
            @NotBlank @Email @Size(max = 255) String emailResponsavel,
            @NotBlank @Size(min = 8, max = 100) String senha,
            @AssertTrue(message = "Aceite dos termos é obrigatório") boolean aceiteTermos
    ) {
    }

    public record CadastroParticularRequest(
            @NotBlank @Size(max = 150) String nome,
            @NotBlank @Email @Size(max = 255) String email,
            @NotBlank @Size(min = 8, max = 100) String senha,
            @AssertTrue(message = "Aceite dos termos é obrigatório") boolean aceiteTermos
    ) {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String senha
    ) {
    }

    public record RefreshRequest(
            @NotBlank String refreshToken
    ) {
    }

    public record AuthResponse(
            String accessToken,
            String refreshToken,
            long expiresInSeconds,
            UsuarioResumo usuario
    ) {
    }

    public record UsuarioResumo(
            Long id,
            String nome,
            String email,
            String tipo,
            Long lojaId,
            List<String> roles,
            List<String> permissions
    ) {
    }
}
