package br.com.zuvvi.leads_crm.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "oportunidade")
public class Oportunidade {

    public enum Status {
        ABERTA, GANHA, PERDIDA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "funil_id", nullable = false)
    private Long funilId;

    @Column(name = "etapa_id", nullable = false)
    private Long etapaId;

    @Column(name = "lead_id")
    private Long leadId;

    @Column(name = "cliente_id", nullable = false)
    private Long clienteId;

    @Column(name = "veiculo_id")
    private Long veiculoId;

    @Column(name = "responsavel_usuario_id")
    private Long responsavelUsuarioId;

    @Column(nullable = false, length = 160)
    private String titulo;

    @Column(name = "valor_estimado", precision = 12, scale = 2)
    private BigDecimal valorEstimado;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status = Status.ABERTA;

    @Column(name = "motivo_perda", length = 150)
    private String motivoPerda;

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
    public Long getFunilId() { return funilId; }
    public void setFunilId(Long funilId) { this.funilId = funilId; }
    public Long getEtapaId() { return etapaId; }
    public void setEtapaId(Long etapaId) { this.etapaId = etapaId; }
    public Long getLeadId() { return leadId; }
    public void setLeadId(Long leadId) { this.leadId = leadId; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public Long getVeiculoId() { return veiculoId; }
    public void setVeiculoId(Long veiculoId) { this.veiculoId = veiculoId; }
    public Long getResponsavelUsuarioId() { return responsavelUsuarioId; }
    public void setResponsavelUsuarioId(Long responsavelUsuarioId) { this.responsavelUsuarioId = responsavelUsuarioId; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public BigDecimal getValorEstimado() { return valorEstimado; }
    public void setValorEstimado(BigDecimal valorEstimado) { this.valorEstimado = valorEstimado; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public String getMotivoPerda() { return motivoPerda; }
    public void setMotivoPerda(String motivoPerda) { this.motivoPerda = motivoPerda; }
}
