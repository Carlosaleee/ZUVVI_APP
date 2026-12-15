package br.com.zuvvi.marketplace;

import br.com.zuvvi.estoque.repository.VeiculoStatusHistRepository;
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

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class EstoqueAnuncioLimitIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private VeiculoStatusHistRepository histRepository;

    @AfterEach
    void cleanup() {
        TenantContext.clear();
    }

    @Test
    void shouldEnforceFreePlan20AdLimitAndTenantIsolation() throws Exception {
        StoreAuth lojaA = cadastrarLoja("Loja Alpha");
        StoreAuth lojaB = cadastrarLoja("Loja Beta");

        // Create vehicle in Loja A
        long veiculoA = criarVeiculo(lojaA.accessToken(), "Toyota", "Corolla", "89900.00");

        // Update status/price in Loja A -> records veiculo_status_hist
        mockMvc.perform(patch("/api/v1/crm/veiculos/" + veiculoA + "/status")
                        .header("Authorization", "Bearer " + lojaA.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RESERVADO\",\"precoVenda\":88500.00,\"motivo\":\"Proposta recebida\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESERVADO"));

        assertThat(histRepository.findAllByLojaIdAndVeiculoIdOrderByCriadoEmDesc(lojaA.lojaId(), veiculoA))
                .hasSize(2);

        // Tenant isolation: Loja B cannot update or publish Loja A's vehicle
        mockMvc.perform(patch("/api/v1/crm/veiculos/" + veiculoA + "/status")
                        .header("Authorization", "Bearer " + lojaB.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"VENDIDO\"}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/crm/anuncios/publicar")
                        .header("Authorization", "Bearer " + lojaB.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"veiculoId\":" + veiculoA + "}"))
                .andExpect(status().isBadRequest());

        // Publish 20 ads in Loja A (free plan limit = 20)
        for (int i = 1; i <= 20; i++) {
            long vid = i == 1 ? veiculoA : criarVeiculo(lojaA.accessToken(), "Honda", "Civic " + i, "95000.00");
            mockMvc.perform(post("/api/v1/crm/anuncios/publicar")
                            .header("Authorization", "Bearer " + lojaA.accessToken())
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"veiculoId\":" + vid + "}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.origem").value("LOJA"));
        }

        mockMvc.perform(get("/api/v1/crm/anuncios/uso")
                        .header("Authorization", "Bearer " + lojaA.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativos").value(20))
                .andExpect(jsonPath("$.limite").value(20))
                .andExpect(jsonPath("$.disponiveis").value(0));

        // 21st ad must be blocked (409 Conflict)
        long veiculo21 = criarVeiculo(lojaA.accessToken(), "VW", "T-Cross", "118000.00");
        mockMvc.perform(post("/api/v1/crm/anuncios/publicar")
                        .header("Authorization", "Bearer " + lojaA.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"veiculoId\":" + veiculo21 + "}"))
                .andExpect(status().isConflict());

        // Public marketplace returns active ads
        mockMvc.perform(get("/api/v1/public/anuncios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].titulo").isNotEmpty());
    }

    private StoreAuth cadastrarLoja(String nomeFantasia) throws Exception {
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
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode node = objectMapper.readTree(resp);
        return new StoreAuth(
                node.get("accessToken").asText(),
                node.get("usuario").get("lojaId").asLong()
        );
    }

    private long criarVeiculo(String token, String marca, String modelo, String preco) throws Exception {
        String body = """
                {
                  "marca": "%s",
                  "modelo": "%s",
                  "versao": "2.0 Flex",
                  "anoFabricacao": 2021,
                  "anoModelo": 2021,
                  "km": 48000,
                  "cambio": "AUTOMATICO",
                  "combustivel": "FLEX",
                  "precoVenda": %s
                }
                """.formatted(marca, modelo, preco);

        String resp = mockMvc.perform(post("/api/v1/crm/veiculos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readTree(resp).get("id").asLong();
    }

    private record StoreAuth(String accessToken, long lojaId) {
    }
}
