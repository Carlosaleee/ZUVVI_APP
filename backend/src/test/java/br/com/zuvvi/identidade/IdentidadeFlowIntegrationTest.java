package br.com.zuvvi.identidade;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class IdentidadeFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @AfterEach
    void cleanupTenant() {
        TenantContext.clear();
    }

    @Test
    void shouldRegisterStoreValidateTenantContextAndRotateRefreshToken() throws Exception {
        String cnpj = String.valueOf(10000000000000L + (System.nanoTime() % 89999999999999L));
        String email = "dono-" + UUID.randomUUID() + "@zuvvi.test";

        String cadastroBody = """
                {
                  "razaoSocial": "Auto Teste Ltda",
                  "nomeFantasia": "Auto Teste Motors",
                  "cnpj": "%s",
                  "emailLoja": "contato@autoteste.com.br",
                  "cidade": "São Paulo",
                  "uf": "SP",
                  "latitude": -23.550520,
                  "longitude": -46.633308,
                  "nomeResponsavel": "Carlos Teste",
                  "emailResponsavel": "%s",
                  "senha": "SenhaForte@123",
                  "aceiteTermos": true
                }
                """.formatted(cnpj, email);

        String cadastroJson = mockMvc.perform(post("/api/v1/auth/cadastro/loja")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cadastroBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andExpect(jsonPath("$.usuario.roles[0]").value("LOJA_DONO"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode authNode = objectMapper.readTree(cadastroJson);
        String accessToken = authNode.get("accessToken").asText();
        String refreshToken = authNode.get("refreshToken").asText();
        long lojaId = authNode.get("usuario").get("lojaId").asLong();
        assertThat(lojaId).isPositive();

        // TenantContext active during request and cleared afterwards
        mockMvc.perform(get("/api/v1/tenant/context")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.lojaId").value(lojaId));

        assertThat(TenantContext.getLojaId()).isNull();

        // Refresh rotates token and invalidates old token
        String refreshJson = mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + refreshToken + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.refreshToken").isNotEmpty())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String newRefreshToken = objectMapper.readTree(refreshJson).get("refreshToken").asText();
        assertThat(newRefreshToken).isNotEqualTo(refreshToken);

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"refreshToken\":\"" + refreshToken + "\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldDenyTenantEndpointToParticularAndLockAfterFailedLogins() throws Exception {
        String email = "part-" + UUID.randomUUID() + "@zuvvi.test";
        String body = """
                {
                  "nome": "Particular Teste",
                  "email": "%s",
                  "senha": "SenhaForte@123",
                  "aceiteTermos": true
                }
                """.formatted(email);

        String resp = mockMvc.perform(post("/api/v1/auth/cadastro/particular")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String accessToken = objectMapper.readTree(resp).get("accessToken").asText();

        mockMvc.perform(get("/api/v1/tenant/context")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isForbidden());

        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"email\":\"" + email + "\",\"senha\":\"Errada123\"}"))
                    .andExpect(status().isUnauthorized());
        }

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"senha\":\"SenhaForte@123\"}"))
                .andExpect(status().isLocked());
    }
}
