package br.com.zuvvi.leads_crm.api;

import br.com.zuvvi.leads_crm.service.LeadContatoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/anuncios")
public class ContatoPublicoController {

    private final LeadContatoService leadContatoService;

    public ContatoPublicoController(LeadContatoService leadContatoService) {
        this.leadContatoService = leadContatoService;
    }

    @PostMapping("/{slug}/contato")
    public ResponseEntity<LeadContatoService.ContatoReveladoResponse> registrarContato(
            @PathVariable String slug,
            @Valid @RequestBody LeadContatoService.ContatoRequest request,
            HttpServletRequest httpRequest
    ) {
        String ip = httpRequest.getRemoteAddr();
        String ua = httpRequest.getHeader("User-Agent");
        var resp = leadContatoService.registrarContatoERevelar(slug, request, ip, ua);
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }
}
