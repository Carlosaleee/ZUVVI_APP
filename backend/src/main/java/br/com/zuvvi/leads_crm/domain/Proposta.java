package br.com.zuvvi.leads_crm.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "proposta")
public class Proposta {

    public enum CanalEnvio {
        WHATSAPP, EMAIL, PRESENCIAL, LINK
    }

    public enum Status {
        RASCUNHO, ENVIADA, VISUALIZADA, ACEITA, RECUSADA, EXPIRADA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "oportunidade_id", nullable = false)
    private Long oportunidadeId;

    @Column(name = "cliente_id", nullable = false)
    private Long clienteId;

    @Column(name = "veiculo_id", nullable = false)
    private Long veiculoId;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(name = "valor_proposto", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorProposto;

    @Column(precision = 12, scale = 2)
    private BigDecimal entrada;

    @Column(columnDefinition = "SMALLINT UNSIGNED")
    private Short parcelas;

    @Column(name = "valor_parcela", precision = 12, scale = 2)
    private BigDecimal valorParcela;

    @Column(columnDefinition = "TEXT")
    private String condicoes;

    @Enumerated(EnumType.STRING)
    @Column(name = "canal_envio", nullable = false, length = 30)
    private CanalEnvio canalEnvio = CanalEnvio.WHATSAPP;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status = Status.RASCUNHO;

    @Column(name = "token_publico", nullable = false, length = 43, columnDefinition = "CHAR(43)")
    private String tokenPublico;

    @Column(name = "validade_ate")
    private LocalDate validadeAte;

    @Column(name = "enviada_em")
    private Instant enviadaEm;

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
    public Long getOportunidadeId() { return oportunidadeId; }
    public void setOportunidadeId(Long oportunidadeId) { this.oportunidadeId = oportunidadeId; }
    public Long getClienteId() { return clienteId; }
    public void setClienteId(Long clienteId) { this.clienteId = clienteId; }
    public Long getVeiculoId() { return veiculoId; }
    public void setVeiculoId(Long veiculoId) { this.veiculoId = veiculoId; }
    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public BigDecimal getValorProposto() { return valorProposto; }
    public void setValorProposto(BigDecimal valorProposto) { this.valorProposto = valorProposto; }
    public BigDecimal getEntrada() { return entrada; }
    public void setEntrada(BigDecimal entrada) { this.entrada = entrada; }
    public Short getParcelas() { return parcelas; }
    public void setParcelas(Short parcelas) { this.parcelas = parcelas; }
    public BigDecimal getValorParcela() { return valorParcela; }
    public void setValorParcela(BigDecimal valorParcela) { this.valorParcela = valorParcela; }
    public String getCondicoes() { return condicoes; }
    public void setCondicoes(String condicoes) { this.condicoes = condicoes; }
    public CanalEnvio getCanalEnvio() { return canalEnvio; }
    public void setCanalEnvio(CanalEnvio canalEnvio) { this.canalEnvio = canalEnvio; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public String getTokenPublico() { return tokenPublico; }
    public void setTokenPublico(String tokenPublico) { this.tokenPublico = tokenPublico; }
    public LocalDate getValidadeAte() { return validadeAte; }
    public void setValidadeAte(LocalDate validadeAte) { this.validadeAte = validadeAte; }
    public Instant getEnviadaEm() { return enviadaEm; }
    public void setEnviadaEm(Instant enviadaEm) { this.enviadaEm = enviadaEm; }
}
