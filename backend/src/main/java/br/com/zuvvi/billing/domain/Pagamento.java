package br.com.zuvvi.billing.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "pagamento")
public class Pagamento {

    public enum Metodo {
        PIX, BOLETO, CARTAO
    }

    public enum Status {
        PENDENTE, CONFIRMADO, FALHOU, ESTORNADO, CHARGEBACK
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "fatura_id", nullable = false)
    private Long faturaId;

    @Column(name = "assinatura_id", nullable = false)
    private Long assinaturaId;

    @Column(nullable = false, length = 40)
    private String gateway;

    @Column(name = "gateway_pagamento_id", nullable = false, length = 120)
    private String gatewayPagamentoId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Metodo metodo;

    @Column(name = "valor_bruto", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorBruto;

    @Column(name = "taxa_gateway", nullable = false, precision = 10, scale = 2)
    private BigDecimal taxaGateway = BigDecimal.ZERO;

    @Column(name = "valor_liquido", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorLiquido;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status;

    @Column(name = "pago_em")
    private Instant pagoEm;

    @Column(name = "estornado_em")
    private Instant estornadoEm;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Long getLojaId() { return lojaId; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public Long getFaturaId() { return faturaId; }
    public void setFaturaId(Long faturaId) { this.faturaId = faturaId; }
    public Long getAssinaturaId() { return assinaturaId; }
    public void setAssinaturaId(Long assinaturaId) { this.assinaturaId = assinaturaId; }
    public String getGateway() { return gateway; }
    public void setGateway(String gateway) { this.gateway = gateway; }
    public String getGatewayPagamentoId() { return gatewayPagamentoId; }
    public void setGatewayPagamentoId(String gatewayPagamentoId) { this.gatewayPagamentoId = gatewayPagamentoId; }
    public Metodo getMetodo() { return metodo; }
    public void setMetodo(Metodo metodo) { this.metodo = metodo; }
    public BigDecimal getValorBruto() { return valorBruto; }
    public void setValorBruto(BigDecimal valorBruto) { this.valorBruto = valorBruto; }
    public BigDecimal getTaxaGateway() { return taxaGateway; }
    public void setTaxaGateway(BigDecimal taxaGateway) { this.taxaGateway = taxaGateway; }
    public BigDecimal getValorLiquido() { return valorLiquido; }
    public void setValorLiquido(BigDecimal valorLiquido) { this.valorLiquido = valorLiquido; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getPagoEm() { return pagoEm; }
    public void setPagoEm(Instant pagoEm) { this.pagoEm = pagoEm; }
    public Instant getEstornadoEm() { return estornadoEm; }
    public void setEstornadoEm(Instant estornadoEm) { this.estornadoEm = estornadoEm; }
}
