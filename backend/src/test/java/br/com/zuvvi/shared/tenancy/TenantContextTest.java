package br.com.zuvvi.shared.tenancy;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TenantContextTest {

    @AfterEach
    void tearDown() {
        TenantContext.clear();
    }

    @Test
    void shouldStoreAndClearLojaId() {
        TenantContext.setLojaId(42L);
        assertThat(TenantContext.getLojaId()).isEqualTo(42L);
        assertThat(TenantContext.requireLojaId()).isEqualTo(42L);

        TenantContext.clear();
        assertThat(TenantContext.getLojaId()).isNull();
    }

    @Test
    void shouldThrowWhenTenantIsRequiredButUnset() {
        assertThatThrownBy(TenantContext::requireLojaId)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("loja_id");
    }
}
