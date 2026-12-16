package br.com.zuvvi.marketplace.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * Persists Anuncio including MySQL 8.4 POINT SRID 4326 spatial column.
 */
@Repository
public class AnuncioJdbcWriter {

    private final JdbcTemplate jdbcTemplate;

    public AnuncioJdbcWriter(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Long insertAnuncioLoja(
            Long lojaId,
            Long veiculoId,
            Long anuncianteUsuarioId,
            String slug,
            String titulo,
            String descricao,
            String marca,
            String modelo,
            String versao,
            int anoFabricacao,
            int anoModelo,
            int km,
            String cambio,
            String combustivel,
            String carroceria,
            String cor,
            BigDecimal preco,
            BigDecimal valorFipe,
            String cidade,
            String uf,
            BigDecimal latitude,
            BigDecimal longitude
    ) {
        double lat = latitude != null ? latitude.doubleValue() : 0.0;
        double lng = longitude != null ? longitude.doubleValue() : 0.0;

        String sql = """
                INSERT INTO anuncio (
                    loja_id, veiculo_id, anunciante_usuario_id, origem, slug, titulo, descricao,
                    marca, modelo, versao, ano_fabricacao, ano_modelo, km, cambio, combustivel,
                    carroceria, cor, preco, valor_fipe, cidade, uf, localizacao, status, publicado_em
                ) VALUES (
                    ?, ?, ?, 'LOJA', ?, ?, ?,
                    ?, ?, ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?, ST_SRID(Point(?, ?), 4326), 'ATIVO', NOW(3)
                )
                """;

        var keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, lojaId);
            ps.setLong(2, veiculoId);
            ps.setLong(3, anuncianteUsuarioId);
            ps.setString(4, slug);
            ps.setString(5, titulo);
            ps.setString(6, descricao);
            ps.setString(7, marca);
            ps.setString(8, modelo);
            ps.setString(9, versao);
            ps.setInt(10, anoFabricacao);
            ps.setInt(11, anoModelo);
            ps.setInt(12, km);
            ps.setString(13, cambio);
            ps.setString(14, combustivel);
            ps.setString(15, carroceria);
            ps.setString(16, cor);
            ps.setBigDecimal(17, preco);
            ps.setBigDecimal(18, valorFipe);
            ps.setString(19, cidade);
            ps.setString(20, uf);
            ps.setDouble(21, lng);
            ps.setDouble(22, lat);
            return ps;
        }, keyHolder);

        return Objects.requireNonNull(keyHolder.getKey(), "Generated anuncio.id must not be null").longValue();
    }

    public Long insertAnuncioParticular(
            Long anuncianteUsuarioId,
            String slug,
            String titulo,
            String descricao,
            String marca,
            String modelo,
            String versao,
            int anoFabricacao,
            int anoModelo,
            int km,
            String cambio,
            String combustivel,
            BigDecimal preco,
            String cidade,
            String uf
    ) {
        String sql = """
                INSERT INTO anuncio (
                    loja_id, veiculo_id, anunciante_usuario_id, origem, slug, titulo, descricao,
                    marca, modelo, versao, ano_fabricacao, ano_modelo, km, cambio, combustivel,
                    preco, cidade, uf, localizacao, status, publicado_em
                ) VALUES (
                    NULL, NULL, ?, 'PARTICULAR', ?, ?, ?,
                    ?, ?, ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ST_SRID(Point(0, 0), 4326), 'ATIVO', NOW(3)
                )
                """;

        var keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, anuncianteUsuarioId);
            ps.setString(2, slug);
            ps.setString(3, titulo);
            ps.setString(4, descricao);
            ps.setString(5, marca);
            ps.setString(6, modelo);
            ps.setString(7, versao);
            ps.setInt(8, anoFabricacao);
            ps.setInt(9, anoModelo);
            ps.setInt(10, km);
            ps.setString(11, cambio);
            ps.setString(12, combustivel);
            ps.setBigDecimal(13, preco);
            ps.setString(14, cidade);
            ps.setString(15, uf);
            return ps;
        }, keyHolder);

        return Objects.requireNonNull(keyHolder.getKey(), "Generated anuncio.id must not be null").longValue();
    }

    public Map<Long, List<String>> findFotosByVeiculoIds(List<Long> veiculoIds) {
        if (veiculoIds == null || veiculoIds.isEmpty()) {
            return Collections.emptyMap();
        }
        String placeholders = veiculoIds.stream().map(id -> "?").collect(Collectors.joining(","));
        String sql = """
                SELECT vf.veiculo_id, m.url_cdn
                FROM veiculo_foto vf
                JOIN midia m ON m.id = vf.midia_id
                WHERE vf.veiculo_id IN (%s)
                ORDER BY vf.capa DESC, vf.ordem ASC
                """.formatted(placeholders);

        Map<Long, List<String>> result = new HashMap<>();
        jdbcTemplate.query(sql, rs -> {
            long veiculoId = rs.getLong("veiculo_id");
            String url = rs.getString("url_cdn");
            if (url != null && !url.isBlank()) {
                result.computeIfAbsent(veiculoId, k -> new ArrayList<>()).add(url);
            }
        }, veiculoIds.toArray());
        return result;
    }
}
