package br.com.zuvvi.representantes.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "vinculo_assinatura")
public class VinculoAssinatura {

    public enum FormaAtribuicao {
        LINK, CODIGO, CADASTRO_ASSISTIDO, AJUSTE_ADMIN
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(name = "representante_id", nullable = false)
    private Long representanteId;

    @Column(name = "assinatura_id", nullable = false)
    private Long assinaturaId;

    @Column(name = "regra_comissao_id", nullable = false)
    private Long regraComissaoId;

    @Enumerated(EnumType.STRING)
    @Column(name = "forma_atribuicao", nullable = false, length = 30)
    private FormaAtribuicao formaAtribuicao = FormaAtribuicao.CODIGO;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public Long getLojaId() { return lojaId; }
    public void setLojaId(Long lojaId) { this.lojaId = lojaId; }
    public Long getRepresentanteId() { return representanteId; }
    public void setRepresentanteId(Long representanteId) { this.representanteId = representanteId; }
    public Long getAssinaturaId() { return assinaturaId; }
    public void setAssinaturaId(Long assinaturaId) { this.assinaturaId = assinaturaId; }
    public Long getRegraComissaoId() { return regraComissaoId; }
    public void setRegraComissaoId(Long regraComissaoId) { this.regraComissaoId = regraComissaoId; }
    public FormaAtribuicao getFormaAtribuicao() { return formaAtribuicao; }
    public void setFormaAtribuicao(FormaAtribuicao formaAtribuicao) { this.formaAtribuicao = formaAtribuicao; }
}
