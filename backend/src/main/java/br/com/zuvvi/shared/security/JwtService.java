package br.com.zuvvi.shared.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.HexFormat;
import java.util.List;

@Service
public class JwtService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final SecretKey signingKey;
    private final long accessExpirationSeconds;

    public JwtService(
            @Value("${zuvvi.security.jwt-secret}") String jwtSecret,
            @Value("${zuvvi.security.jwt-access-expiration-seconds:900}") long accessExpirationSeconds
    ) {
        if (jwtSecret == null || jwtSecret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalArgumentException("zuvvi.security.jwt-secret must be at least 32 bytes");
        }
        this.signingKey = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        this.accessExpirationSeconds = accessExpirationSeconds;
    }

    public String generateAccessToken(
            Long usuarioId,
            String email,
            String tipo,
            Long lojaId,
            List<String> roles,
            List<String> permissions
    ) {
        Instant now = Instant.now();
        var builder = Jwts.builder()
                .subject(String.valueOf(usuarioId))
                .claim("email", email)
                .claim("tipo", tipo)
                .claim("roles", roles)
                .claim("perms", permissions)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusSeconds(accessExpirationSeconds)));

        if (lojaId != null) {
            builder.claim("lojaId", lojaId);
        }
        return builder.signWith(signingKey).compact();
    }

    public JwtClaims parseAndValidate(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();

        Long usuarioId = Long.valueOf(claims.getSubject());
        String email = claims.get("email", String.class);
        String tipo = claims.get("tipo", String.class);
        Number lojaIdNum = claims.get("lojaId", Number.class);
        Long lojaId = lojaIdNum != null ? lojaIdNum.longValue() : null;
        List<String> roles = extractStringList(claims, "roles");
        List<String> permissions = extractStringList(claims, "perms");

        return new JwtClaims(usuarioId, email, tipo, lojaId, roles, permissions);
    }

    public String generateRefreshToken() {
        byte[] bytes = new byte[48];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String sha256Hex(String rawValue) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawValue.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", e);
        }
    }

    public long getAccessExpirationSeconds() {
        return accessExpirationSeconds;
    }

    @SuppressWarnings("unchecked")
    private static List<String> extractStringList(Claims claims, String key) {
        Object raw = claims.get(key);
        if (raw instanceof List<?> list) {
            return list.stream().map(String::valueOf).toList();
        }
        return List.of();
    }

    public record JwtClaims(
            Long usuarioId,
            String email,
            String tipo,
            Long lojaId,
            List<String> roles,
            List<String> permissions
    ) {
    }
}
