package br.com.zuvvi.identidade.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "consentimento")
public class Consentimento {

    public enum Finalidade {
        TERMOS_USO, CONTATO_COMERCIAL, PROPOSTA_PARTICULAR, USO_IA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "loja_id")
    private Long lojaId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private Finalidade finalidade;

    @Column(name = "versao_termo", nullable = false, length = 20)
    private String versaoTermo;

    @Column(nullable = false)
    private boolean concedido;

    @Column(length = 45)
    private String ip;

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
    public void setFinalidade(Finalidade finalidade) { this.finalidade = finalidade; }
    public void setVersaoTermo(String versaoTermo) { this.versaoTermo = versaoTermo; }
    public void setConcedido(boolean concedido) { this.concedido = concedido; }
    public void setIp(String ip) { this.ip = ip; }
    public void setUserAgent(String userAgent) { this.userAgent = userAgent; }
}
