package br.com.zuvvi.representantes.repository;

import br.com.zuvvi.representantes.domain.LancamentoComissao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LancamentoComissaoRepository extends JpaRepository<LancamentoComissao, Long> {
    List<LancamentoComissao> findAllByRepresentanteIdOrderByCriadoEmDesc(Long representanteId);
    List<LancamentoComissao> findAllByPagamentoIdAndTipo(Long pagamentoId, LancamentoComissao.Tipo tipo);
    boolean existsByLancamentoOrigemIdAndTipo(Long lancamentoOrigemId, LancamentoComissao.Tipo tipo);
}
