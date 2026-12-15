package br.com.zuvvi.representantes.service;

import br.com.zuvvi.billing.event.BillingEvents.*;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class ComissaoEventListener {

    private final ComissaoService comissaoService;

    public ComissaoEventListener(ComissaoService comissaoService) {
        this.comissaoService = comissaoService;
    }

    @EventListener
    public void onAssinaturaCriada(AssinaturaCriadaEvent event) {
        comissaoService.vincularAssinatura(event);
    }

    @EventListener
    public void onPagamentoConfirmado(PagamentoConfirmadoEvent event) {
        comissaoService.processarPagamentoConfirmado(event);
    }

    @EventListener
    public void onPagamentoEstornado(PagamentoEstornadoEvent event) {
        comissaoService.processarPagamentoEstornado(event);
    }
}
