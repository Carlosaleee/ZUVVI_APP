package br.com.zuvvi.representantes.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "lancamento_comissao")
public class LancamentoComissao {

    public enum Tipo { CREDITO, REVERSAO }
    public enum Estado { PREVISTO, A_LIBERAR, DISPONIVEL, PAGO, REVERTIDO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "representante_id", nullable = false)
    private Long representanteId;

    @Column(name = "vinculo_id", nullable = false)
    private Long vinculoId;

    @Column(name = "pagamento_id", nullable = false)
    private Long pagamentoId;

    @Column(name = "regra_comissao_id", nullable = false)
    private Long regraComissaoId;

    @Column(name = "lancamento_origem_id")
    private Long lancamentoOrigemId;

    @Column(name = "repasse_id")
    private Long repasseId;

    @Column(name = "numero_parcela", nullable = false, columnDefinition = "SMALLINT UNSIGNED")
    private Short numeroParcela;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Tipo tipo;

    @Column(name = "valor_base", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorBase;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal percentual;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal valor;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_atual", nullable = false, length = 30)
    private Estado estadoAtual = Estado.A_LIBERAR;

    @Column(name = "liberar_em")
    private Instant liberarEm;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Long getRepresentanteId() { return representanteId; }
    public void setRepresentanteId(Long representanteId) { this.representanteId = representanteId; }
    public Long getVinculoId() { return vinculoId; }
    public void setVinculoId(Long vinculoId) { this.vinculoId = vinculoId; }
    public Long getPagamentoId() { return pagamentoId; }
    public void setPagamentoId(Long pagamentoId) { this.pagamentoId = pagamentoId; }
    public Long getRegraComissaoId() { return regraComissaoId; }
    public void setRegraComissaoId(Long regraComissaoId) { this.regraComissaoId = regraComissaoId; }
    public Long getLancamentoOrigemId() { return lancamentoOrigemId; }
    public void setLancamentoOrigemId(Long lancamentoOrigemId) { this.lancamentoOrigemId = lancamentoOrigemId; }
    public Short getNumeroParcela() { return numeroParcela; }
    public void setNumeroParcela(Short numeroParcela) { this.numeroParcela = numeroParcela; }
    public Tipo getTipo() { return tipo; }
    public void setTipo(Tipo tipo) { this.tipo = tipo; }
    public BigDecimal getValorBase() { return valorBase; }
    public void setValorBase(BigDecimal valorBase) { this.valorBase = valorBase; }
    public BigDecimal getPercentual() { return percentual; }
    public void setPercentual(BigDecimal percentual) { this.percentual = percentual; }
    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }
    public Estado getEstadoAtual() { return estadoAtual; }
    public void setEstadoAtual(Estado estadoAtual) { this.estadoAtual = estadoAtual; }
    public Instant getLiberarEm() { return liberarEm; }
    public void setLiberarEm(Instant liberarEm) { this.liberarEm = liberarEm; }
    public Instant getCriadoEm() { return criadoEm; }
}
