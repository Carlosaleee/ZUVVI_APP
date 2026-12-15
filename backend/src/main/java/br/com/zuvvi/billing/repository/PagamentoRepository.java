package br.com.zuvvi.billing.repository;

import br.com.zuvvi.billing.domain.Pagamento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PagamentoRepository extends JpaRepository<Pagamento, Long> {
    Optional<Pagamento> findByGatewayAndGatewayPagamentoId(String gateway, String gatewayPagamentoId);
}
