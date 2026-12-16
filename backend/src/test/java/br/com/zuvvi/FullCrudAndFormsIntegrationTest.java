package br.com.zuvvi;

import br.com.zuvvi.estoque.domain.FipeCache;
import br.com.zuvvi.estoque.service.FipeService;
import br.com.zuvvi.shared.tenancy.TenantContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class FullCrudAndFormsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private FipeService fipeService;

    @AfterEach
    void cleanupTenant() {
        TenantContext.clear();
    }

    @Test
    @DisplayName("Segurança: endpoint protegido sem token retorna 401 JSON padronizado")
    void shouldReturn401JsonWhenUnauthenticated() throws Exception {
        mockMvc.perform(post("/api/v1/crm/veiculos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail").isNotEmpty());
    }

    @Test
    @DisplayName("Fluxo Loja completo: Cadastro -> Novo Veículo -> FIPE -> Publicar -> Lead -> Funil -> Proposta -> Venda -> Plano")
    void shouldExecuteCompleteLojaCrmAndMarketplaceFlow() throws Exception {
        // Arrange: cadastrar loja
        String cnpj = String.valueOf(10000000000000L + (System.nanoTime() % 89999999999999L));
        String email = "loja-" + UUID.randomUUID() + "@zuvvi.test";
        String cadastroLojaJson = """
                {
                  "razaoSocial": "Zuvvi Motors Teste Ltda",
                  "nomeFantasia": "Zuvvi Motors",
                  "cnpj": "%s",
                  "emailLoja": "%s",
                  "cidade": "Registro",
                  "uf": "SP",
                  "nomeResponsavel": "Carlos Teste",
                  "emailResponsavel": "%s",
                  "senha": "SenhaForte@123",
                  "aceiteTermos": true
                }
                """.formatted(cnpj, email, email);

        String authBody = mockMvc.perform(post("/api/v1/auth/cadastro/loja")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cadastroLojaJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andReturn()
                .getResponse()
                .getContentAsString();

        String accessToken = objectMapper.readTree(authBody).get("accessToken").asText();

        // Arrange: cache FIPE por marca/modelo/ano
        String fipeCode = "99" + String.valueOf(System.nanoTime()).substring(7, 11) + "-1";
        fipeService.salvarCache(
                fipeCode,
                FipeCache.TipoVeiculo.CARRO,
                "Toyota",
                "Corolla",
                2021,
                "FLEX",
                "2026-11",
                new BigDecimal("114500.00")
        );

        // Act & Assert: consulta FIPE por marca/modelo/anoModelo
        mockMvc.perform(get("/api/v1/public/fipe/referencia")
                        .param("marca", "Toyota")
                        .param("modelo", "Corolla")
                        .param("anoModelo", "2021"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valorReferencia").value(114500.0));

        // Act & Assert: criar veículo no CRM
        String veiculoBody = """
                {
                  "marca": "Toyota",
                  "modelo": "Corolla",
                  "versao": "XEi 2.0",
                  "placa": "ABC1D23",
                  "anoFabricacao": 2021,
                  "anoModelo": 2021,
                  "km": 42000,
                  "cambio": "AUTOMATICO",
                  "combustivel": "FLEX",
                  "valorFipe": 114500.00,
                  "precoVenda": 109900.00
                }
                """;
        String veiculoResp = mockMvc.perform(post("/api/v1/crm/veiculos")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(veiculoBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andReturn()
                .getResponse()
                .getContentAsString();
        long veiculoId = objectMapper.readTree(veiculoResp).get("id").asLong();

        // Act & Assert: listar e atualizar status/preço
        mockMvc.perform(get("/api/v1/crm/veiculos")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(veiculoId));

        mockMvc.perform(patch("/api/v1/crm/veiculos/{id}/status", veiculoId)
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"DISPONIVEL\",\"precoVenda\":108900.00,\"motivo\":\"Ajuste teste\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.precoVenda").value(108900.0));

        // Act & Assert: publicar anúncio e conferir uso
        String anuncioResp = mockMvc.perform(post("/api/v1/crm/anuncios/publicar")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"veiculoId\":" + veiculoId + "}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").isNotEmpty())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String slug = objectMapper.readTree(anuncioResp).get("slug").asText();

        mockMvc.perform(get("/api/v1/crm/anuncios/uso")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ativos").value(1))
                .andExpect(jsonPath("$.limite").value(20));

        // Act & Assert: detalhe público + contato mascarado gera Lead + Oportunidade
        mockMvc.perform(get("/api/v1/public/anuncios/{slug}", slug))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.slug").value(slug));

        String contatoResp = mockMvc.perform(post("/api/v1/public/anuncios/{slug}/contato", slug)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Comprador Teste",
                                  "email": "comprador@zuvvi.test",
                                  "telefone": "13999990000",
                                  "origem": "REVELAR_TELEFONE",
                                  "consentimentoLgpd": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.telefoneRevelado").value(true))
                .andReturn()
                .getResponse()
                .getContentAsString();
        long oportunidadeId = objectMapper.readTree(contatoResp).get("oportunidadeId").asLong();

        // Act & Assert: funil Kanban -> mover etapa -> proposta -> venda
        String kanbanJson = mockMvc.perform(get("/api/v1/crm/funil")
                        .header("Authorization", "Bearer " + accessToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etapas").isArray())
                .andReturn()
                .getResponse()
                .getContentAsString();
        JsonNode kanbanNode = objectMapper.readTree(kanbanJson);
        long segundaEtapaId = kanbanNode.get("etapas").get(1).get("id").asLong();

        mockMvc.perform(patch("/api/v1/crm/oportunidades/{id}/etapa", oportunidadeId)
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"etapaId\":" + segundaEtapaId + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etapaId").value(segundaEtapaId));

        mockMvc.perform(post("/api/v1/crm/propostas")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "oportunidadeId": %d,
                                  "veiculoId": %d,
                                  "valorProposto": 107500.00,
                                  "entrada": 30000.00,
                                  "condicoes": "Validade de 7 dias"
                                }
                                """.formatted(oportunidadeId, veiculoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("ENVIADA"));

        mockMvc.perform(post("/api/v1/crm/vendas")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "oportunidadeId": %d,
                                  "veiculoId": %d,
                                  "valorVenda": 107500.00,
                                  "formaPagamento": "PIX"
                                }
                                """.formatted(oportunidadeId, veiculoId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.valorVenda").value(107500.0));

        // Act & Assert: assinar CRM Completo
        mockMvc.perform(post("/api/v1/crm/assinaturas/assinar-crm")
                        .header("Authorization", "Bearer " + accessToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"gateway\":\"ASAAS\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.status").value("PENDENTE"));
    }

    @Test
    @DisplayName("Fluxo Particular e Representante: cadastro, publicação particular, login e extrato")
    void shouldExecuteParticularAndRepresentanteFlows() throws Exception {
        // Particular: cadastro + publicar anúncio particular + listar
        String emailPart = "part-" + UUID.randomUUID() + "@zuvvi.test";
        String partAuth = mockMvc.perform(post("/api/v1/auth/cadastro/particular")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Particular Teste",
                                  "email": "%s",
                                  "senha": "SenhaForte@123",
                                  "aceiteTermos": true
                                }
                                """.formatted(emailPart)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String partToken = objectMapper.readTree(partAuth).get("accessToken").asText();

        mockMvc.perform(post("/api/v1/particular/anuncios")
                        .header("Authorization", "Bearer " + partToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "marca": "Honda",
                                  "modelo": "Civic",
                                  "versao": "Touring",
                                  "anoFabricacao": 2020,
                                  "anoModelo": 2020,
                                  "km": 35000,
                                  "cambio": "CVT",
                                  "combustivel": "GASOLINA",
                                  "preco": 124900.00,
                                  "cidade": "Registro",
                                  "uf": "SP",
                                  "descricao": "Único dono"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.origem").value("PARTICULAR"));

        mockMvc.perform(get("/api/v1/particular/anuncios")
                        .header("Authorization", "Bearer " + partToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].marca").value("Honda"));

        // Particular não pode acessar CRM de loja -> 403 JSON
        mockMvc.perform(get("/api/v1/crm/veiculos")
                        .header("Authorization", "Bearer " + partToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.detail").isNotEmpty());

        // Representante: cadastro + login + extrato
        String emailRep = "rep-" + UUID.randomUUID() + "@zuvvi.test";
        String repCode = "REP" + String.valueOf(System.nanoTime()).substring(7, 13);
        String repDoc = String.valueOf(10000000000000L + (System.nanoTime() % 89999999999999L));
        mockMvc.perform(post("/api/v1/public/representantes/cadastro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "nome": "Rep Teste",
                                  "email": "%s",
                                  "senha": "SenhaForte@123",
                                  "codigoIndicacao": "%s",
                                  "tipoPessoa": "PJ",
                                  "documento": "%s"
                                }
                                """.formatted(emailRep, repCode, repDoc)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.codigoIndicacao").isNotEmpty());

        String repLogin = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "senha": "SenhaForte@123"
                                }
                                """.formatted(emailRep)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String repToken = objectMapper.readTree(repLogin).get("accessToken").asText();
        assertThat(repToken).isNotBlank();

        mockMvc.perform(get("/api/v1/representante/extrato")
                        .header("Authorization", "Bearer " + repToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.codigoIndicacao").isNotEmpty());
    }
}
