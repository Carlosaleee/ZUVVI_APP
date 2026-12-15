package br.com.zuvvi.representantes.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "regra_comissao")
public class RegraComissao {

    public enum BaseCalculo {
        VALOR_RECEBIDO, VALOR_LIQUIDO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String nome;

    @Column(nullable = false)
    private Integer versao;

    @Column(name = "percentual_primeira", nullable = false, precision = 5, scale = 2)
    private BigDecimal percentualPrimeira;

    @Column(name = "percentual_demais", nullable = false, precision = 5, scale = 2)
    private BigDecimal percentualDemais;

    @Column(name = "teto_parcelas", nullable = false, columnDefinition = "SMALLINT UNSIGNED")
    private Short tetoParcelas;

    @Column(name = "dias_carencia", nullable = false, columnDefinition = "SMALLINT UNSIGNED")
    private Short diasCarencia;

    @Enumerated(EnumType.STRING)
    @Column(name = "base_calculo", nullable = false, length = 30)
    private BaseCalculo baseCalculo;

    @Column(name = "vigencia_inicio", nullable = false)
    private LocalDate vigenciaInicio;

    @Column(nullable = false)
    private boolean ativa;

    public Long getId() { return id; }
    public String getNome() { return nome; }
    public Integer getVersao() { return versao; }
    public BigDecimal getPercentualPrimeira() { return percentualPrimeira; }
    public BigDecimal getPercentualDemais() { return percentualDemais; }
    public Short getTetoParcelas() { return tetoParcelas; }
    public Short getDiasCarencia() { return diasCarencia; }
    public BaseCalculo getBaseCalculo() { return baseCalculo; }
    public boolean isAtiva() { return ativa; }
}
