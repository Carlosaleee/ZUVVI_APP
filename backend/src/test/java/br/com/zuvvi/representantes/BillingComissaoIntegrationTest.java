package br.com.zuvvi.representantes;

import br.com.zuvvi.representantes.domain.LancamentoComissao;
import br.com.zuvvi.shared.tenancy.TenantContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BillingComissaoIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @AfterEach
    void cleanup() {
        TenantContext.clear();
    }

    @Test
    void shouldHandleIdempotentWebhooksUpgradeTo40AdsAndEnforce50Percent10Percent12CapAndReversal() throws Exception {
        // 1. Cadastrar representante e autenticar no Portal
        String repCode = "REP" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        String repEmail = "rep-" + UUID.randomUUID() + "@zuvvi.test";
        String repDoc = String.valueOf(10000000000000L + (System.nanoTime() % 89999999999999L));
        String repBody = """
                {
                  "nome": "Carlos Representante",
                  "email": "%s",
                  "senha": "SenhaForte@123",
                  "codigoIndicacao": "%s",
                  "tipoPessoa": "MEI",
                  "documento": "%s"
                }
                """.formatted(repEmail, repCode, repDoc);

        mockMvc.perform(post("/api/v1/public/representantes/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(repBody))
                .andExpect(status().isCreated());

        String repLoginResp = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + repEmail + "\",\"senha\":\"SenhaForte@123\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String repToken = objectMapper.readTree(repLoginResp).get("accessToken").asText();

        // 2. Cadastrar loja (inicia com limite 20) e assinar CRM_COMPLETO com código do representante
        String lojaToken = cadastrarLoja("Comissao Auto Loja");
        mockMvc.perform(get("/api/v1/crm/anuncios/uso")
                        .header("Authorization", "Bearer " + lojaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.limite").value(20));

        String gwSubId = "sub_" + UUID.randomUUID().toString().substring(0, 10);
        String assResp = mockMvc.perform(post("/api/v1/crm/assinaturas/assinar-crm")
                        .header("Authorization", "Bearer " + lojaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "gateway": "ASAAS",
                                  "gatewayAssinaturaId": "%s",
                                  "codigoIndicacao": "%s",
                                  "formaAtribuicao": "CODIGO"
                                }
                                """.formatted(gwSubId, repCode)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        assertThat(objectMapper.readTree(assResp).get("status").asText()).isEqualTo("PENDENTE");

        // 3. Parcela 1 (R$ 399,00) -> +199,50 e ativa CRM (limite sobe para 40)
        String evt1 = "evt_" + UUID.randomUUID();
        String pag1 = "pay_" + UUID.randomUUID();
        enviarWebhookConfirmado(evt1, gwSubId, pag1, 1);

        // Idempotência: reenviar mesmo evento não duplica
        mockMvc.perform(post("/api/v1/public/webhooks/billing")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookConfirmadoJson(evt1, gwSubId, pag1, 1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.processado").value(false))
                .andExpect(jsonPath("$.status").value("DUPLICADO_IGNORADO"));

        mockMvc.perform(get("/api/v1/crm/anuncios/uso")
                        .header("Authorization", "Bearer " + lojaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.limite").value(40));

        // 4. Parcelas 2 a 12 (11 x R$ 39,90 = 438,90; total = R$ 638,40)
        String pag3 = null;
        for (int p = 2; p <= 12; p++) {
            String payId = "pay_" + p + "_" + UUID.randomUUID().toString().substring(0, 6);
            if (p == 3) {
                pag3 = payId;
            }
            enviarWebhookConfirmado("evt_" + p + "_" + UUID.randomUUID(), gwSubId, payId, p);
        }

        // 5. Parcela 13 -> R$ 0,00 (sem comissão vitalícia)
        enviarWebhookConfirmado("evt_13_" + UUID.randomUUID(), gwSubId, "pay_13_" + UUID.randomUUID(), 13);

        // Conferir extrato antes do estorno: exatamente 12 lançamentos e saldo 638.40
        String extratoAntes = mockMvc.perform(get("/api/v1/representante/extrato")
                        .header("Authorization", "Bearer " + repToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lancamentos.length()").value(12))
                .andReturn().getResponse().getContentAsString();
        assertThat(new BigDecimal(objectMapper.readTree(extratoAntes).get("saldoLiquido").asText()))
                .isEqualByComparingTo("638.40");

        // 6. Estorno da 3ª parcela -> gera REVERSAO (-39.90) ligada ao original; saldo = 598.50
        mockMvc.perform(post("/api/v1/public/webhooks/billing")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "gateway": "ASAAS",
                                  "eventoExternoId": "evt_estorno_%s",
                                  "tipoEvento": "PAGAMENTO_ESTORNADO",
                                  "gatewayAssinaturaId": "%s",
                                  "gatewayPagamentoId": "%s",
                                  "metodo": "PIX",
                                  "valorBruto": 399.00
                                }
                                """.formatted(UUID.randomUUID(), gwSubId, pag3)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PROCESSADO"));

        String extratoDepois = mockMvc.perform(get("/api/v1/representante/extrato")
                        .header("Authorization", "Bearer " + repToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lancamentos.length()").value(13))
                .andReturn().getResponse().getContentAsString();

        JsonNode depoisNode = objectMapper.readTree(extratoDepois);
        assertThat(new BigDecimal(depoisNode.get("saldoLiquido").asText())).isEqualByComparingTo("598.50");
        assertThat(new BigDecimal(depoisNode.get("totalRevertido").asText())).isEqualByComparingTo("-39.90");

        JsonNode rev = depoisNode.get("lancamentos").get(0);
        assertThat(rev.get("tipo").asText()).isEqualTo(LancamentoComissao.Tipo.REVERSAO.name());
        assertThat(rev.get("lancamentoOrigemId").asLong()).isPositive();
    }

    private void enviarWebhookConfirmado(String evtId, String gwSubId, String gwPayId, int parcela) throws Exception {
        mockMvc.perform(post("/api/v1/public/webhooks/billing")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(webhookConfirmadoJson(evtId, gwSubId, gwPayId, parcela)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.processado").value(true))
                .andExpect(jsonPath("$.status").value("PROCESSADO"));
    }

    private String webhookConfirmadoJson(String evtId, String gwSubId, String gwPayId, int parcela) {
        return """
                {
                  "gateway": "ASAAS",
                  "eventoExternoId": "%s",
                  "tipoEvento": "PAGAMENTO_CONFIRMADO",
                  "gatewayAssinaturaId": "%s",
                  "gatewayPagamentoId": "%s",
                  "numeroParcela": %d,
                  "metodo": "PIX",
                  "valorBruto": 399.00,
                  "taxaGateway": 5.00
                }
                """.formatted(evtId, gwSubId, gwPayId, parcela);
    }

    private String cadastrarLoja(String nomeFantasia) throws Exception {
        String cnpj = String.valueOf(10000000000000L + (System.nanoTime() % 89999999999999L));
        String email = "dono-" + UUID.randomUUID() + "@zuvvi.test";
        String body = """
                {
                  "razaoSocial": "%s Ltda",
                  "nomeFantasia": "%s",
                  "cnpj": "%s",
                  "emailLoja": "contato-%s@zuvvi.test",
                  "cidade": "São Paulo",
                  "uf": "SP",
                  "latitude": -23.550520,
                  "longitude": -46.633308,
                  "nomeResponsavel": "Responsável",
                  "emailResponsavel": "%s",
                  "senha": "SenhaForte@123",
                  "aceiteTermos": true
                }
                """.formatted(nomeFantasia, nomeFantasia, cnpj, UUID.randomUUID(), email);

        String resp = mockMvc.perform(post("/api/v1/auth/cadastro/loja")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();

        return objectMapper.readTree(resp).get("accessToken").asText();
    }
}
