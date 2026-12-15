package br.com.zuvvi.leads_crm.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lead_evento")
public class LeadEvento {

    public enum Tipo {
        CRIACAO, REVELACAO_TELEFONE, ATRIBUICAO, CONTATO, STATUS_ALTERADO, NOTA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id")
    private Long lojaId;

    @Column(name = "lead_id", nullable = false)
    private Long leadId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Tipo tipo;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public void setLeadId(Long leadId) { this.leadId = leadId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public void setTipo(Tipo tipo) { this.tipo = tipo; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
}
