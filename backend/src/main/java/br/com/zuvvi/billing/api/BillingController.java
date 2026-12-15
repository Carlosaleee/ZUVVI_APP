package br.com.zuvvi.billing.api;

import br.com.zuvvi.billing.domain.Assinatura;
import br.com.zuvvi.billing.service.BillingService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
public class BillingController {

    private final BillingService billingService;
    private final ObjectMapper objectMapper;

    public BillingController(BillingService billingService, ObjectMapper objectMapper) {
        this.billingService = billingService;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/api/v1/crm/assinaturas/assinar-crm")
    @PreAuthorize("hasRole('LOJA_DONO') or hasAuthority('FINANCEIRO_VER')")
    public ResponseEntity<Assinatura> assinarCrm(@RequestBody(required = false) BillingService.AssinarCrmRequest request) {
        var req = request != null ? request : new BillingService.AssinarCrmRequest(null, null, null, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(billingService.assinarCrmCompleto(req));
    }

    @PostMapping("/api/v1/public/webhooks/billing")
    public BillingService.WebhookResult receberWebhook(@Valid @RequestBody BillingService.WebhookRequest request)
            throws JsonProcessingException {
        String rawJson = objectMapper.writeValueAsString(request);
        return billingService.processarWebhook(request, rawJson);
    }
}
