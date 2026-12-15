package br.com.zuvvi.shared.security;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
            "zuvvi-test-secret-key-with-at-least-32-bytes-123456",
            900
    );

    @Test
    void shouldGenerateAndParseAccessTokenWithTenantAndAuthorities() {
        String token = jwtService.generateAccessToken(
                10L,
                "dono@loja.com.br",
                "LOJA",
                99L,
                List.of("LOJA_DONO"),
                List.of("ESTOQUE_VER", "ANUNCIO_PUBLICAR")
        );

        JwtService.JwtClaims claims = jwtService.parseAndValidate(token);

        assertThat(claims.usuarioId()).isEqualTo(10L);
        assertThat(claims.email()).isEqualTo("dono@loja.com.br");
        assertThat(claims.tipo()).isEqualTo("LOJA");
        assertThat(claims.lojaId()).isEqualTo(99L);
        assertThat(claims.roles()).containsExactly("LOJA_DONO");
        assertThat(claims.permissions()).containsExactly("ESTOQUE_VER", "ANUNCIO_PUBLICAR");
    }

    @Test
    void shouldGenerateDeterministicSha256HexForRefreshToken() {
        String raw = jwtService.generateRefreshToken();
        String hash1 = jwtService.sha256Hex(raw);
        String hash2 = jwtService.sha256Hex(raw);

        assertThat(raw).isNotBlank();
        assertThat(hash1).hasSize(64).isEqualTo(hash2);
    }
}
