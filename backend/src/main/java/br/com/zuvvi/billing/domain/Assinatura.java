package br.com.zuvvi.billing.domain;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "assinatura")
public class Assinatura {

    public enum Status {
        PENDENTE, ATIVA, INADIMPLENTE, CANCELADA, SUSPENSA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "plano_id", nullable = false)
    private Long planoId;

    @Column(nullable = false, length = 40)
    private String gateway;

    @Column(name = "gateway_assinatura_id", length = 120)
    private String gatewayAssinaturaId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status = Status.PENDENTE;

    @Column(name = "inicio_em", nullable = false)
    private Instant inicioEm;

    @Column(name = "proximo_vencimento")
    private LocalDate proximoVencimento;

    @Column(name = "cancelada_em")
    private Instant canceladaEm;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        this.criadoEm = now;
        this.atualizadoEm = now;
    }

    @PreUpdate
    void preUpdate() {
        this.atualizadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Long getLojaId() { return lojaId; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public Long getPlanoId() { return planoId; }
    public void setPlanoId(Long planoId) { this.planoId = planoId; }
    public String getGateway() { return gateway; }
    public void setGateway(String gateway) { this.gateway = gateway; }
    public String getGatewayAssinaturaId() { return gatewayAssinaturaId; }
    public void setGatewayAssinaturaId(String gatewayAssinaturaId) { this.gatewayAssinaturaId = gatewayAssinaturaId; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getInicioEm() { return inicioEm; }
    public void setInicioEm(Instant inicioEm) { this.inicioEm = inicioEm; }
    public LocalDate getProximoVencimento() { return proximoVencimento; }
    public void setProximoVencimento(LocalDate proximoVencimento) { this.proximoVencimento = proximoVencimento; }
    public Instant getCanceladaEm() { return canceladaEm; }
    public void setCanceladaEm(Instant canceladaEm) { this.canceladaEm = canceladaEm; }
}
