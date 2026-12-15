package br.com.zuvvi.identidade.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "usuario_papel")
public class UsuarioPapel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "papel_id", nullable = false)
    private Papel papel;

    @Column(name = "loja_id")
    private Long lojaId;

    @Column(name = "concedido_por_usuario_id")
    private Long concedidoPorUsuarioId;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public Papel getPapel() { return papel; }
    public void setPapel(Papel papel) { this.papel = papel; }
    public Long getLojaId() { return lojaId; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public Long getConcedidoPorUsuarioId() { return concedidoPorUsuarioId; }
    public void setConcedidoPorUsuarioId(Long concedidoPorUsuarioId) { this.concedidoPorUsuarioId = concedidoPorUsuarioId; }
}
