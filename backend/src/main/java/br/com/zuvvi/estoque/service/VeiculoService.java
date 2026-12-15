package br.com.zuvvi.estoque.service;

import br.com.zuvvi.estoque.domain.Veiculo;
import br.com.zuvvi.estoque.domain.VeiculoStatusHist;
import br.com.zuvvi.estoque.repository.VeiculoRepository;
import br.com.zuvvi.estoque.repository.VeiculoStatusHistRepository;
import br.com.zuvvi.shared.tenancy.TenantContext;
import jakarta.validation.constraints.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class VeiculoService {

    private final VeiculoRepository veiculoRepository;
    private final VeiculoStatusHistRepository histRepository;

    public VeiculoService(VeiculoRepository veiculoRepository, VeiculoStatusHistRepository histRepository) {
        this.veiculoRepository = veiculoRepository;
        this.histRepository = histRepository;
    }

    @Transactional
    public Veiculo criar(CriarVeiculoRequest req, Long usuarioId) {
        Long lojaId = TenantContext.requireLojaId();

        Veiculo v = new Veiculo();
        v.setLojaId(lojaId);
        v.setPlaca(req.placa());
        v.setCodigoFipe(req.codigoFipe());
        v.setMarca(req.marca());
        v.setModelo(req.modelo());
        v.setVersao(req.versao());
        v.setAnoFabricacao(req.anoFabricacao().shortValue());
        v.setAnoModelo(req.anoModelo().shortValue());
        v.setKm(req.km() != null ? req.km() : 0);
        v.setCambio(req.cambio());
        v.setCombustivel(req.combustivel());
        v.setCarroceria(req.carroceria());
        v.setCor(req.cor());
        v.setValorFipe(req.valorFipe());
        v.setCustoAquisicao(req.custoAquisicao());
        v.setPrecoVenda(req.precoVenda());
        v.setObservacoes(req.observacoes());
        v.setCriadoPorId(usuarioId);
        v = veiculoRepository.save(v);

        registrarHistorico(lojaId, v.getId(), usuarioId, null, v.getStatus().name(), null, v.getPrecoVenda(), "Cadastro inicial");
        return v;
    }

    @Transactional(readOnly = true)
    public List<Veiculo> listarDoTenant() {
        return veiculoRepository.findAllByLojaIdOrderByCriadoEmDesc(TenantContext.requireLojaId());
    }

    @Transactional(readOnly = true)
    public Veiculo buscarDoTenant(Long veiculoId) {
        Long lojaId = TenantContext.requireLojaId();
        return veiculoRepository.findByIdAndLojaId(veiculoId, lojaId)
                .orElseThrow(() -> new IllegalArgumentException("Veículo não encontrado para esta loja"));
    }

    @Transactional
    public Veiculo atualizarStatusOuPreco(Long veiculoId, Veiculo.Status novoStatus, BigDecimal novoPreco, String motivo, Long usuarioId) {
        Long lojaId = TenantContext.requireLojaId();
        Veiculo v = veiculoRepository.findByIdAndLojaId(veiculoId, lojaId)
                .orElseThrow(() -> new IllegalArgumentException("Veículo não encontrado para esta loja"));

        String statusAnterior = v.getStatus().name();
        BigDecimal precoAnterior = v.getPrecoVenda();

        if (novoStatus != null) {
            v.setStatus(novoStatus);
        }
        if (novoPreco != null) {
            v.setPrecoVenda(novoPreco);
        }
        v = veiculoRepository.save(v);

        registrarHistorico(lojaId, v.getId(), usuarioId, statusAnterior, v.getStatus().name(), precoAnterior, v.getPrecoVenda(), motivo);
        return v;
    }

    private void registrarHistorico(
            Long lojaId,
            Long veiculoId,
            Long usuarioId,
            String statusAnterior,
            String statusNovo,
            BigDecimal precoAnterior,
            BigDecimal precoNovo,
            String motivo
    ) {
        VeiculoStatusHist h = new VeiculoStatusHist();
        h.setLojaId(lojaId);
        h.setVeiculoId(veiculoId);
        h.setUsuarioId(usuarioId);
        h.setStatusAnterior(statusAnterior);
        h.setStatusNovo(statusNovo);
        h.setPrecoAnterior(precoAnterior);
        h.setPrecoNovo(precoNovo);
        h.setMotivo(motivo);
        histRepository.save(h);
    }

    public record CriarVeiculoRequest(
            @Size(max = 10) String placa,
            @Size(max = 20) String codigoFipe,
            @NotBlank @Size(max = 60) String marca,
            @NotBlank @Size(max = 100) String modelo,
            @Size(max = 120) String versao,
            @NotNull @Min(1950) @Max(2100) Integer anoFabricacao,
            @NotNull @Min(1950) @Max(2100) Integer anoModelo,
            @Min(0) Integer km,
            @NotNull Veiculo.Cambio cambio,
            @NotNull Veiculo.Combustivel combustivel,
            @Size(max = 30) String carroceria,
            @Size(max = 30) String cor,
            @DecimalMin("0.00") BigDecimal valorFipe,
            @DecimalMin("0.00") BigDecimal custoAquisicao,
            @NotNull @DecimalMin("0.01") BigDecimal precoVenda,
            String observacoes
    ) {
    }
}
