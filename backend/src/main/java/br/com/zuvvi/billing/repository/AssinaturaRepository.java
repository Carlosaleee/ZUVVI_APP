package br.com.zuvvi.billing.repository;

import br.com.zuvvi.billing.domain.Assinatura;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssinaturaRepository extends JpaRepository<Assinatura, Long> {
    Optional<Assinatura> findByGatewayAndGatewayAssinaturaId(String gateway, String gatewayAssinaturaId);
    List<Assinatura> findAllByLojaIdOrderByCriadoEmDesc(Long lojaId);
}
