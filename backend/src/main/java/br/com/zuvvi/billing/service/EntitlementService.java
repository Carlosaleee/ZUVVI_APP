package br.com.zuvvi.billing.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Resolves plan entitlements (e.g., 20 active ads on free plan, 40 on CRM_COMPLETO)
 * and provides pessimistic row locking on loja during ad publication.
 */
@Service
public class EntitlementService {

    public static final String RECURSO_ANUNCIOS_ATIVOS = "ANUNCIOS_ATIVOS";
    private static final int DEFAULT_FREE_AD_LIMIT = 20;

    private final JdbcTemplate jdbcTemplate;

    public EntitlementService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void lockLojaForPublish(Long lojaId) {
        List<Long> locked = jdbcTemplate.query(
                "SELECT id FROM loja WHERE id = ? FOR UPDATE",
                (rs, rowNum) -> rs.getLong("id"),
                lojaId
        );
        if (locked.isEmpty()) {
            throw new IllegalArgumentException("Loja não encontrada: " + lojaId);
        }
    }

    public int getLimiteAnunciosAtivos(Long lojaId) {
        List<Integer> activePlanLimit = jdbcTemplate.query("""
                SELECT pd.limite_valor
                FROM assinatura a
                JOIN plano p ON p.id = a.plano_id
                JOIN plano_direito pd ON pd.plano_id = p.id
                WHERE a.loja_id = ?
                  AND a.status = 'ATIVA'
                  AND pd.recurso_codigo = ?
                  AND pd.habilitado = 1
                ORDER BY a.id DESC
                LIMIT 1
                """,
                (rs, rowNum) -> (Integer) rs.getObject("limite_valor"),
                lojaId,
                RECURSO_ANUNCIOS_ATIVOS
        );

        if (!activePlanLimit.isEmpty() && activePlanLimit.getFirst() != null) {
            return activePlanLimit.getFirst();
        }

        List<Integer> freePlanLimit = jdbcTemplate.query("""
                SELECT pd.limite_valor
                FROM plano p
                JOIN plano_direito pd ON pd.plano_id = p.id
                WHERE p.codigo = 'LOJISTA_GRATUITO'
                  AND pd.recurso_codigo = ?
                  AND pd.habilitado = 1
                LIMIT 1
                """,
                (rs, rowNum) -> (Integer) rs.getObject("limite_valor"),
                RECURSO_ANUNCIOS_ATIVOS
        );

        if (!freePlanLimit.isEmpty() && freePlanLimit.getFirst() != null) {
            return freePlanLimit.getFirst();
        }
        return DEFAULT_FREE_AD_LIMIT;
    }
}
