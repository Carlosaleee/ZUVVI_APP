package br.com.zuvvi.leads_crm.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "etapa")
public class Etapa {

    public enum Tipo {
        ABERTA, GANHA, PERDIDA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "funil_id", nullable = false)
    private Long funilId;

    @Column(nullable = false, length = 60)
    private String nome;

    @Column(nullable = false, columnDefinition = "SMALLINT UNSIGNED")
    private Short ordem;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Tipo tipo = Tipo.ABERTA;

    @Column(name = "cor_hex", length = 7, columnDefinition = "CHAR(7)")
    private String corHex;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Long getLojaId() { return lojaId; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public Long getFunilId() { return funilId; }
    public void setFunilId(Long funilId) { this.funilId = funilId; }
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    public Short getOrdem() { return ordem; }
    public void setOrdem(Short ordem) { this.ordem = ordem; }
    public Tipo getTipo() { return tipo; }
    public void setTipo(Tipo tipo) { this.tipo = tipo; }
    public String getCorHex() { return corHex; }
    public void setCorHex(String corHex) { this.corHex = corHex; }
}
