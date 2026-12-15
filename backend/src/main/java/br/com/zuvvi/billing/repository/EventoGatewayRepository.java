package br.com.zuvvi.billing.repository;

import br.com.zuvvi.billing.domain.EventoGateway;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventoGatewayRepository extends JpaRepository<EventoGateway, Long> {
    boolean existsByGatewayAndEventoExternoId(String gateway, String eventoExternoId);
}
