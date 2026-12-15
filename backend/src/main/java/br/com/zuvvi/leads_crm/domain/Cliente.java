package br.com.zuvvi.leads_crm.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "cliente")
public class Cliente {

    public enum Origem {
        MARKETPLACE, BALCAO, WHATSAPP, INDICACAO, IMPORTACAO, OUTRO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "responsavel_usuario_id")
    private Long responsavelUsuarioId;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(length = 255)
    private String email;

    @Column(name = "telefone_enc", columnDefinition = "VARBINARY(512)")
    private byte[] telefoneEnc;

    @Column(name = "telefone_hash", length = 64, columnDefinition = "CHAR(64)")
    private String telefoneHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Origem origem = Origem.MARKETPLACE;

    @Column(name = "consentimento_contato", nullable = false)
    private boolean consentimentoContato;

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
    public Long getResponsavelUsuarioId() { return responsavelUsuarioId; }
    public void setResponsavelUsuarioId(Long responsavelUsuarioId) { this.responsavelUsuarioId = responsavelUsuarioId; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public void setTelefoneEnc(byte[] telefoneEnc) { this.telefoneEnc = telefoneEnc; }
    public void setTelefoneHash(String telefoneHash) { this.telefoneHash = telefoneHash; }
    public Origem getOrigem() { return origem; }
    public void setOrigem(Origem origem) { this.origem = origem; }
    public boolean isConsentimentoContato() { return consentimentoContato; }
    public void setConsentimentoContato(boolean consentimentoContato) { this.consentimentoContato = consentimentoContato; }
}
