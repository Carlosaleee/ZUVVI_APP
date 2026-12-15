package br.com.zuvvi.shared.tenancy;

/**
 * Holds the active tenant identifier (loja_id) for the current request thread.
 */
public final class TenantContext {

    private static final ThreadLocal<Long> CURRENT_LOJA_ID = new ThreadLocal<>();

    private TenantContext() {
    }

    public static void setLojaId(Long lojaId) {
        CURRENT_LOJA_ID.set(lojaId);
    }

    public static Long getLojaId() {
        return CURRENT_LOJA_ID.get();
    }

    public static Long requireLojaId() {
        Long lojaId = CURRENT_LOJA_ID.get();
        if (lojaId == null) {
            throw new IllegalStateException("Tenant context (loja_id) is not set for the current request");
        }
        return lojaId;
    }

    public static void clear() {
        CURRENT_LOJA_ID.remove();
    }
}
