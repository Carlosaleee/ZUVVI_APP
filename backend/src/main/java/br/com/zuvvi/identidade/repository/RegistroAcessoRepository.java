package br.com.zuvvi.identidade.repository;

import br.com.zuvvi.identidade.domain.RegistroAcesso;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RegistroAcessoRepository extends JpaRepository<RegistroAcesso, Long> {
}
