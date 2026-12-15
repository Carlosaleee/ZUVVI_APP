package br.com.zuvvi.leads_crm.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "oportunidade_historico")
public class OportunidadeHistorico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "oportunidade_id", nullable = false)
    private Long oportunidadeId;

    @Column(name = "etapa_anterior_id")
    private Long etapaAnteriorId;

    @Column(name = "etapa_nova_id", nullable = false)
    private Long etapaNovaId;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public void setOportunidadeId(Long oportunidadeId) { this.oportunidadeId = oportunidadeId; }
    public void setEtapaAnteriorId(Long etapaAnteriorId) { this.etapaAnteriorId = etapaAnteriorId; }
    public void setEtapaNovaId(Long etapaNovaId) { this.etapaNovaId = etapaNovaId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
}
