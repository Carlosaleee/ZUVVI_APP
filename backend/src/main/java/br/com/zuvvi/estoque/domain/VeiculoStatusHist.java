package br.com.zuvvi.estoque.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "veiculo_status_hist")
public class VeiculoStatusHist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "veiculo_id", nullable = false)
    private Long veiculoId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "status_anterior", length = 30)
    private String statusAnterior;

    @Column(name = "status_novo", nullable = false, length = 30)
    private String statusNovo;

    @Column(name = "preco_anterior", precision = 12, scale = 2)
    private BigDecimal precoAnterior;

    @Column(name = "preco_novo", precision = 12, scale = 2)
    private BigDecimal precoNovo;

    @Column(length = 255)
    private String motivo;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public void setVeiculoId(Long veiculoId) { this.veiculoId = veiculoId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public void setStatusAnterior(String statusAnterior) { this.statusAnterior = statusAnterior; }
    public void setStatusNovo(String statusNovo) { this.statusNovo = statusNovo; }
    public void setPrecoAnterior(BigDecimal precoAnterior) { this.precoAnterior = precoAnterior; }
    public void setPrecoNovo(BigDecimal precoNovo) { this.precoNovo = precoNovo; }
    public void setMotivo(String motivo) { this.motivo = motivo; }
}
