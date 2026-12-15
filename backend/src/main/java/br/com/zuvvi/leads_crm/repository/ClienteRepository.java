package br.com.zuvvi.leads_crm.repository;

import br.com.zuvvi.leads_crm.domain.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    Optional<Cliente> findFirstByLojaIdAndTelefoneHash(Long lojaId, String telefoneHash);
    Optional<Cliente> findByIdAndLojaId(Long id, Long lojaId);
    List<Cliente> findAllByLojaIdOrderByCriadoEmDesc(Long lojaId);
}
