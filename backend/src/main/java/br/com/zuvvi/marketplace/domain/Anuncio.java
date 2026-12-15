package br.com.zuvvi.marketplace.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "anuncio")
public class Anuncio {

    public enum Origem {
        LOJA, PARTICULAR
    }

    public enum Status {
        RASCUNHO, EM_MODERACAO, ATIVO, PAUSADO, RESERVADO, VENDIDO, REPROVADO, REMOVIDO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id")
    private Long lojaId;

    @Column(name = "veiculo_id")
    private Long veiculoId;

    @Column(name = "anunciante_usuario_id", nullable = false)
    private Long anuncianteUsuarioId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Origem origem;

    @Column(nullable = false, length = 200)
    private String slug;

    @Column(nullable = false, length = 200)
    private String titulo;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(nullable = false, length = 60)
    private String marca;

    @Column(nullable = false, length = 100)
    private String modelo;

    @Column(length = 120)
    private String versao;

    @Column(name = "ano_fabricacao", nullable = false, columnDefinition = "SMALLINT UNSIGNED")
    private Short anoFabricacao;

    @Column(name = "ano_modelo", nullable = false, columnDefinition = "SMALLINT UNSIGNED")
    private Short anoModelo;

    @Column(nullable = false)
    private Integer km;

    @Column(nullable = false, length = 30)
    private String cambio;

    @Column(nullable = false, length = 30)
    private String combustivel;

    @Column(length = 30)
    private String carroceria;

    @Column(length = 30)
    private String cor;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal preco;

    @Column(name = "valor_fipe", precision = 12, scale = 2)
    private BigDecimal valorFipe;

    @Column(nullable = false, length = 100)
    private String cidade;

    @Column(nullable = false, length = 2, columnDefinition = "CHAR(2)")
    private String uf;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status;

    @Column(nullable = false)
    private boolean destaque;

    @Column(nullable = false)
    private Integer visualizacoes;

    @Column(name = "publicado_em")
    private Instant publicadoEm;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    public Long getId() { return id; }
    public Long getLojaId() { return lojaId; }
    public Long getVeiculoId() { return veiculoId; }
    public Origem getOrigem() { return origem; }
    public String getSlug() { return slug; }
    public String getTitulo() { return titulo; }
    public String getMarca() { return marca; }
    public String getModelo() { return modelo; }
    public String getVersao() { return versao; }
    public Short getAnoFabricacao() { return anoFabricacao; }
    public Short getAnoModelo() { return anoModelo; }
    public Integer getKm() { return km; }
    public String getCambio() { return cambio; }
    public String getCombustivel() { return combustivel; }
    public BigDecimal getPreco() { return preco; }
    public BigDecimal getValorFipe() { return valorFipe; }
    public String getCidade() { return cidade; }
    public String getUf() { return uf; }
    public Status getStatus() { return status; }
    public Instant getPublicadoEm() { return publicadoEm; }
}
