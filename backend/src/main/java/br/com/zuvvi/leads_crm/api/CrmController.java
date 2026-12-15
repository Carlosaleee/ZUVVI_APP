package br.com.zuvvi.leads_crm.api;

import br.com.zuvvi.leads_crm.domain.Lead;
import br.com.zuvvi.leads_crm.domain.Oportunidade;
import br.com.zuvvi.leads_crm.domain.Proposta;
import br.com.zuvvi.leads_crm.domain.Venda;
import br.com.zuvvi.leads_crm.service.CrmService;
import br.com.zuvvi.shared.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/crm")
public class CrmController {

    private final CrmService crmService;

    public CrmController(CrmService crmService) {
        this.crmService = crmService;
    }

    @GetMapping("/leads")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR') or hasAuthority('LEAD_VER')")
    public List<Lead> listarLeads() {
        return crmService.listarLeadsDoTenant();
    }

    @GetMapping("/funil")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR') or hasAuthority('LEAD_VER')")
    public CrmService.KanbanResponse obterFunil() {
        return crmService.obterKanbanDoTenant();
    }

    @PatchMapping("/oportunidades/{id}/etapa")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR') or hasAuthority('LEAD_ATENDER')")
    public Oportunidade moverEtapa(
            @PathVariable Long id,
            @Valid @RequestBody MoverEtapaRequest request,
            @AuthenticationPrincipal JwtService.JwtClaims claims
    ) {
        return crmService.moverEtapa(id, request.etapaId(), claims.usuarioId());
    }

    @PostMapping("/propostas")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasRole('LOJA_VENDEDOR') or hasAuthority('PROPOSTA_ENVIAR')")
    public ResponseEntity<Proposta> criarProposta(
            @Valid @RequestBody CrmService.CriarPropostaRequest request,
            @AuthenticationPrincipal JwtService.JwtClaims claims
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(crmService.criarProposta(request, claims.usuarioId()));
    }

    @PostMapping("/vendas")
    @PreAuthorize("hasRole('LOJA_DONO') or hasRole('LOJA_GERENTE') or hasAuthority('VENDA_FECHAR')")
    public ResponseEntity<Venda> registrarVenda(
            @Valid @RequestBody CrmService.RegistrarVendaRequest request,
            @AuthenticationPrincipal JwtService.JwtClaims claims
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(crmService.registrarVenda(request, claims.usuarioId()));
    }

    public record MoverEtapaRequest(@NotNull Long etapaId) {
    }
}
