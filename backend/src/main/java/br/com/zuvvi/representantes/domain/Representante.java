package br.com.zuvvi.representantes.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "representante")
public class Representante {

    public enum TipoPessoa { PF, MEI, PJ }
    public enum StatusFiscal { PENDENTE, REGULAR, BLOQUEADO }
    public enum Status { PENDENTE, ATIVO, SUSPENSO, INATIVO }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(name = "codigo_indicacao", nullable = false, length = 20)
    private String codigoIndicacao;

    @Column(nullable = false, length = 150)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_pessoa", nullable = false, length = 10)
    private TipoPessoa tipoPessoa = TipoPessoa.MEI;

    @Column(name = "documento_hash", nullable = false, length = 64, columnDefinition = "CHAR(64)")
    private String documentoHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_fiscal", nullable = false, length = 30)
    private StatusFiscal statusFiscal = StatusFiscal.PENDENTE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status = Status.ATIVO;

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
    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public String getCodigoIndicacao() { return codigoIndicacao; }
    public void setCodigoIndicacao(String codigoIndicacao) { this.codigoIndicacao = codigoIndicacao; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public TipoPessoa getTipoPessoa() { return tipoPessoa; }
    public void setTipoPessoa(TipoPessoa tipoPessoa) { this.tipoPessoa = tipoPessoa; }
    public void setDocumentoHash(String documentoHash) { this.documentoHash = documentoHash; }
    public StatusFiscal getStatusFiscal() { return statusFiscal; }
    public void setStatusFiscal(StatusFiscal statusFiscal) { this.statusFiscal = statusFiscal; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
}
