package br.com.zuvvi.estoque.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "veiculo")
public class Veiculo {

    public enum Status {
        DISPONIVEL, RESERVADO, EM_NEGOCIACAO, VENDIDO, INATIVO
    }

    public enum Cambio {
        MANUAL, AUTOMATICO, AUTOMATIZADO, CVT
    }

    public enum Combustivel {
        FLEX, GASOLINA, ETANOL, DIESEL, HIBRIDO, ELETRICO, GNV
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id", nullable = false)
    private Long lojaId;

    @Column(length = 10)
    private String placa;

    @Column(name = "codigo_fipe", length = 20)
    private String codigoFipe;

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
    private Integer km = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Cambio cambio;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Combustivel combustivel;

    @Column(length = 30)
    private String carroceria;

    @Column(length = 30)
    private String cor;

    @Column(name = "valor_fipe", precision = 12, scale = 2)
    private BigDecimal valorFipe;

    @Column(name = "custo_aquisicao", precision = 12, scale = 2)
    private BigDecimal custoAquisicao;

    @Column(name = "preco_venda", nullable = false, precision = 12, scale = 2)
    private BigDecimal precoVenda;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status = Status.DISPONIVEL;

    @Column(columnDefinition = "TEXT")
    private String observacoes;

    @Column(name = "criado_por_id")
    private Long criadoPorId;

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
    public String getPlaca() { return placa; }
    public void setPlaca(String placa) { this.placa = placa; }
    public String getCodigoFipe() { return codigoFipe; }
    public void setCodigoFipe(String codigoFipe) { this.codigoFipe = codigoFipe; }
    public String getMarca() { return marca; }
    public void setMarca(String marca) { this.marca = marca; }
    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }
    public String getVersao() { return versao; }
    public void setVersao(String versao) { this.versao = versao; }
    public Short getAnoFabricacao() { return anoFabricacao; }
    public void setAnoFabricacao(Short anoFabricacao) { this.anoFabricacao = anoFabricacao; }
    public Short getAnoModelo() { return anoModelo; }
    public void setAnoModelo(Short anoModelo) { this.anoModelo = anoModelo; }
    public Integer getKm() { return km; }
    public void setKm(Integer km) { this.km = km; }
    public Cambio getCambio() { return cambio; }
    public void setCambio(Cambio cambio) { this.cambio = cambio; }
    public Combustivel getCombustivel() { return combustivel; }
    public void setCombustivel(Combustivel combustivel) { this.combustivel = combustivel; }
    public String getCarroceria() { return carroceria; }
    public void setCarroceria(String carroceria) { this.carroceria = carroceria; }
    public String getCor() { return cor; }
    public void setCor(String cor) { this.cor = cor; }
    public BigDecimal getValorFipe() { return valorFipe; }
    public void setValorFipe(BigDecimal valorFipe) { this.valorFipe = valorFipe; }
    public BigDecimal getCustoAquisicao() { return custoAquisicao; }
    public void setCustoAquisicao(BigDecimal custoAquisicao) { this.custoAquisicao = custoAquisicao; }
    public BigDecimal getPrecoVenda() { return precoVenda; }
    public void setPrecoVenda(BigDecimal precoVenda) { this.precoVenda = precoVenda; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public String getObservacoes() { return observacoes; }
    public void setObservacoes(String observacoes) { this.observacoes = observacoes; }
    public Long getCriadoPorId() { return criadoPorId; }
    public void setCriadoPorId(Long criadoPorId) { this.criadoPorId = criadoPorId; }
    public Instant getCriadoEm() { return criadoEm; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
