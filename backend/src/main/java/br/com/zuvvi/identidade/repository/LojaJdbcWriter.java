package br.com.zuvvi.identidade.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.Objects;

/**
 * Persists Loja including MySQL 8.4 POINT SRID 4326 spatial column.
 */
@Repository
public class LojaJdbcWriter {

    private final JdbcTemplate jdbcTemplate;

    public LojaJdbcWriter(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long insertLoja(
            String razaoSocial,
            String nomeFantasia,
            String cnpj,
            String slug,
            String email,
            String cidade,
            String uf,
            BigDecimal latitude,
            BigDecimal longitude
    ) {
        double lat = latitude != null ? latitude.doubleValue() : 0.0;
        double lng = longitude != null ? longitude.doubleValue() : 0.0;

        String sql = """
                INSERT INTO loja (razao_social, nome_fantasia, cnpj, slug, email, cidade, uf, latitude, longitude, localizacao, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ST_SRID(Point(?, ?), 4326), 'PENDENTE')
                """;

        var keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, razaoSocial);
            ps.setString(2, nomeFantasia);
            ps.setString(3, cnpj);
            ps.setString(4, slug);
            ps.setString(5, email);
            ps.setString(6, cidade);
            ps.setString(7, uf);
            ps.setObject(8, latitude);
            ps.setObject(9, longitude);
            ps.setDouble(10, lng);
            ps.setDouble(11, lat);
            return ps;
        }, keyHolder);

        return Objects.requireNonNull(keyHolder.getKey(), "Generated loja.id must not be null").longValue();
    }
}
