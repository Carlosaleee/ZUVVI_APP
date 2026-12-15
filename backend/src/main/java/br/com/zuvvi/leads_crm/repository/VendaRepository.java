package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.Venda;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VendaRepository extends JpaRepository<Venda, Long> {
    List<Venda> findAllByLojaIdOrderByDataVendaDesc(Long lojaId);
}
