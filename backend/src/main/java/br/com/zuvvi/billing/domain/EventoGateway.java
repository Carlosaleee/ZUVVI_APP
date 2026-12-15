package br.com.zuvvi.billing.domain;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "evento_gateway")
public class EventoGateway {

    public enum Status {
        RECEBIDO, PROCESSADO, ERRO, IGNORADO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 40)
    private String gateway;

    @Column(name = "evento_externo_id", nullable = false, length = 140)
    private String eventoExternoId;

    @Column(name = "tipo_evento", nullable = false, length = 80)
    private String tipoEvento;

    @Column(name = "payload_json", nullable = false, columnDefinition = "JSON")
    private String payloadJson;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status = Status.RECEBIDO;

    @Column(name = "erro_mensagem", columnDefinition = "TEXT")
    private String erroMensagem;

    @Column(name = "processado_em")
    private Instant processadoEm;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @PrePersist
    void prePersist() {
        this.criadoEm = Instant.now();
    }

    public Long getId() { return id; }
    public void setGateway(String gateway) { this.gateway = gateway; }
    public void setEventoExternoId(String eventoExternoId) { this.eventoExternoId = eventoExternoId; }
    public void setTipoEvento(String tipoEvento) { this.tipoEvento = tipoEvento; }
    public void setPayloadJson(String payloadJson) { this.payloadJson = payloadJson; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public void setErroMensagem(String erroMensagem) { this.erroMensagem = erroMensagem; }
    public void setProcessadoEm(Instant processadoEm) { this.processadoEm = processadoEm; }
}
