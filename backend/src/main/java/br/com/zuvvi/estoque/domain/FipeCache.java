package br.com.zuvvi.estoque.domain;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "fipe_cache")
public class FipeCache {

    public enum TipoVeiculo {
        CARRO, MOTO, CAMINHAO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "codigo_fipe", nullable = false, length = 20)
    private String codigoFipe;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_veiculo", nullable = false, length = 20)
    private TipoVeiculo tipoVeiculo = TipoVeiculo.CARRO;

    @Column(nullable = false, length = 60)
    private String marca;

    @Column(nullable = false, length = 120)
    private String modelo;

    @Column(name = "ano_modelo", nullable = false, columnDefinition = "SMALLINT UNSIGNED")
    private Short anoModelo;

    @Column(nullable = false, length = 30)
    private String combustivel;

    @Column(name = "mes_referencia", nullable = false, length = 7, columnDefinition = "CHAR(7)")
    private String mesReferencia;

    @Column(name = "valor_fipe", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorFipe;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    @PreUpdate
    void touch() {
        this.atualizadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public String getCodigoFipe() { return codigoFipe; }
    public void setCodigoFipe(String codigoFipe) { this.codigoFipe = codigoFipe; }
    public TipoVeiculo getTipoVeiculo() { return tipoVeiculo; }
    public void setTipoVeiculo(TipoVeiculo tipoVeiculo) { this.tipoVeiculo = tipoVeiculo; }
    public String getMarca() { return marca; }
    public void setMarca(String marca) { this.marca = marca; }
    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }
    public Short getAnoModelo() { return anoModelo; }
    public void setAnoModelo(Short anoModelo) { this.anoModelo = anoModelo; }
    public String getCombustivel() { return combustivel; }
    public void setCombustivel(String combustivel) { this.combustivel = combustivel; }
    public String getMesReferencia() { return mesReferencia; }
    public void setMesReferencia(String mesReferencia) { this.mesReferencia = mesReferencia; }
    public BigDecimal getValorFipe() { return valorFipe; }
    public void setValorFipe(BigDecimal valorFipe) { this.valorFipe = valorFipe; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
}
