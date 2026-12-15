package br.com.zuvvi.leads_crm.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "`lead`")
public class Lead {

    public enum Origem {
        REVELAR_TELEFONE, WHATSAPP, FORMULARIO, MANUAL, IMPORTACAO
    }

    public enum Status {
        NOVO, EM_ATENDIMENTO, QUALIFICADO, CONVERTIDO, DESCARTADO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id")
    private Long lojaId;

    @Column(name = "anuncio_id")
    private Long anuncioId;

    @Column(name = "veiculo_id")
    private Long veiculoId;

    @Column(name = "cliente_id")
    private Long clienteId;

    @Column(name = "responsavel_usuario_id")
    private Long responsavelUsuarioId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Origem origem;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(length = 255)
    private String email;

    @Column(name = "telefone_enc", nullable = false, columnDefinition = "VARBINARY(512)")
    private byte[] telefoneEnc;

    @Column(name = "telefone_hash", nullable = false, length = 64, columnDefinition = "CHAR(64)")
    private String telefoneHash;

    @Column(columnDefinition = "TEXT")
    private String mensagem;

    @Column(name = "telefone_revelado", nullable = false)
    private boolean telefoneRevelado;

    @Column(name = "consentimento_lgpd", nullable = false)
    private boolean consentimentoLgpd = true;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status = Status.NOVO;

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
    public Long getAnuncioId() { return anuncioId; }
    public void setAnuncioId(Long anuncioId) { this.anuncioId = anuncioId; }
    public Long getVeiculoId() { return veiculoId; }
    public void setVeiculoId(Long veiculoId) { this.veiculoId = veiculoId; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public Long getResponsavelUsuarioId() { return responsavelUsuarioId; }
    public void setResponsavelUsuarioId(Long responsavelUsuarioId) { this.responsavelUsuarioId = responsavelUsuarioId; }
    public Origem getOrigem() { return origem; }
    public void setOrigem(Origem origem) { this.origem = origem; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public void setTelefoneEnc(byte[] telefoneEnc) { this.telefoneEnc = telefoneEnc; }
    public void setTelefoneHash(String telefoneHash) { this.telefoneHash = telefoneHash; }
    public String getMensagem() { return mensagem; }
    public void setMensagem(String mensagem) { this.mensagem = mensagem; }
    public boolean isTelefoneRevelado() { return telefoneRevelado; }
    public void setTelefoneRevelado(boolean telefoneRevelado) { this.telefoneRevelado = telefoneRevelado; }
    public boolean isConsentimentoLgpd() { return consentimentoLgpd; }
    public void setConsentimentoLgpd(boolean consentimentoLgpd) { this.consentimentoLgpd = consentimentoLgpd; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public Instant getCriadoEm() { return criadoEm; }
}
