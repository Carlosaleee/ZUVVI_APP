package br.com.zuvvi.identidade.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "registro_acesso")
public class RegistroAcesso {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "loja_id")
    private Long lojaId;

    @Column(nullable = false, length = 45)
    private String ip;

    @Column(name = "porta_logica")
    private Integer portaLogica;

    @Column(nullable = false, length = 60)
    private String acao;

    @Column(name = "user_agent", length = 255)
    private String userAgent;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public void setIp(String ip) { this.ip = ip; }
    public void setPortaLogica(Integer portaLogica) { this.portaLogica = portaLogica; }
    public void setAcao(String acao) { this.acao = acao; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
}
