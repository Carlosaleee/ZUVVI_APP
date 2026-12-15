package br.com.zuvvi.representantes.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lancamento_estado_hist")
public class LancamentoEstadoHist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lancamento_id", nullable = false)
    private Long lancamentoId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private LancamentoComissao.Estado estado;

    @Column(length = 255)
    private String motivo;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public void setLancamentoId(Long lancamentoId) { this.lancamentoId = lancamentoId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public void setEstado(LancamentoComissao.Estado estado) { this.estado = estado; }
    public void setMotivo(String motivo) { this.motivo = motivo; }
}
