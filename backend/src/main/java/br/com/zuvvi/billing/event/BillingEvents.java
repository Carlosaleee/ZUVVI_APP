package br.com.zuvvi.billing.event;

import java.math.BigDecimal;
import java.time.Instant;

public final class BillingEvents {

    private BillingEvents() {
    }

    public record AssinaturaCriadaEvent(
            Long assinaturaId,
            Long lojaId,
            String codigoIndicacao,
            String formaAtribuicao
    ) {
    }

    public record PagamentoConfirmadoEvent(
            Long pagamentoId,
            Long assinaturaId,
            Long lojaId,
            int numeroParcela,
            BigDecimal valorBruto,
            BigDecimal valorLiquido,
            Instant pagoEm
    ) {
    }

    public record PagamentoEstornadoEvent(
            Long pagamentoId,
            Long assinaturaId,
            String motivo
    ) {
    }
}
