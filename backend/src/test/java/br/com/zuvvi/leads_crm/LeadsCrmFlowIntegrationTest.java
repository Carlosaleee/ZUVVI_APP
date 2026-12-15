package br.com.zuvvi.leads_crm;

import br.com.zuvvi.estoque.repository.VeiculoRepository;
import br.com.zuvvi.leads_crm.repository.OportunidadeHistoricoRepository;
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
class LeadsCrmFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private VeiculoRepository veiculoRepository;

    @Autowired
    private OportunidadeHistoricoRepository oportunidadeHistoricoRepository;

    @AfterEach
    void cleanup() {
        TenantContext.clear();
    }

    @Test
    void shouldCaptureMaskedPhoneLeadMoveKanbanCreateProposalAndCloseSale() throws Exception {
        StoreAuth lojaA = cadastrarLoja("Premium CRM Motors");
        StoreAuth lojaB = cadastrarLoja("Outra Loja");

        long veiculoId = criarVeiculo(lojaA.accessToken());
        String slug = publicarAnuncio(lojaA.accessToken(), veiculoId);

        // Public masked-phone reveal creates Lead + Cliente + Oportunidade + Consentimento
        String contatoBody = """
                {
                  "nome": "Marcos Comprador",
                  "email": "marcos@comprador.com.br",
                  "telefone": "(11) 99999-8888",
                  "origem": "REVELAR_TELEFONE",
                  "mensagem": "Tenho interesse no Corolla",
                  "consentimentoLgpd": true
                }
                """;

        String contatoResp = mockMvc.perform(post("/api/v1/public/anuncios/" + slug + "/contato")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(contatoBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.telefoneRevelado").value(true))
                .andExpect(jsonPath("$.telefoneContato").isNotEmpty())
                .andExpect(jsonPath("$.oportunidadeId").isNumber())
                .andReturn()
                .getResponse()
                .getContentAsString();

        long oportunidadeId = objectMapper.readTree(contatoResp).get("oportunidadeId").asLong();

        // Tenant isolation: Loja B sees 0 leads and cannot move Loja A's opportunity
        mockMvc.perform(get("/api/v1/crm/leads")
                        .header("Authorization", "Bearer " + lojaB.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // Loja A reads Kanban and moves opportunity to "Em contato"
        String funilResp = mockMvc.perform(get("/api/v1/crm/funil")
                        .header("Authorization", "Bearer " + lojaA.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etapas.length()").value(5))
                .andExpect(jsonPath("$.oportunidades.length()").value(1))
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode funilNode = objectMapper.readTree(funilResp);
        long etapaEmContatoId = funilNode.get("etapas").get(1).get("id").asLong();

        mockMvc.perform(patch("/api/v1/crm/oportunidades/" + oportunidadeId + "/etapa")
                        .header("Authorization", "Bearer " + lojaB.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"etapaId\":" + etapaEmContatoId + "}"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(patch("/api/v1/crm/oportunidades/" + oportunidadeId + "/etapa")
                        .header("Authorization", "Bearer " + lojaA.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"etapaId\":" + etapaEmContatoId + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.etapaId").value(etapaEmContatoId));

        // Create proposal
        String propostaBody = """
                {
                  "oportunidadeId": %d,
                  "valorProposto": 88500.00,
                  "entrada": 30000.00,
                  "parcelas": 48,
                  "valorParcela": 1650.00,
                  "canalEnvio": "WHATSAPP"
                }
                """.formatted(oportunidadeId);

        String propResp = mockMvc.perform(post("/api/v1/crm/propostas")
                        .header("Authorization", "Bearer " + lojaA.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(propostaBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tokenPublico").isNotEmpty())
                .andReturn()
                .getResponse()
                .getContentAsString();

        long propostaId = objectMapper.readTree(propResp).get("id").asLong();

        // Register sale -> closes opportunity and marks vehicle VENDIDO
        String vendaBody = """
                {
                  "oportunidadeId": %d,
                  "propostaId": %d,
                  "valorVenda": 88500.00,
                  "formaPagamento": "FINANCIAMENTO"
                }
                """.formatted(oportunidadeId, propostaId);

        mockMvc.perform(post("/api/v1/crm/vendas")
                        .header("Authorization", "Bearer " + lojaA.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(vendaBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CONCLUIDA"));

        var veiculoAtualizado = veiculoRepository.findByIdAndLojaId(veiculoId, lojaA.lojaId()).orElseThrow();
        assertThat(veiculoAtualizado.getStatus().name()).isEqualTo("VENDIDO");
        assertThat(oportunidadeHistoricoRepository.findAllByLojaIdAndOportunidadeIdOrderByCriadoEmDesc(lojaA.lojaId(), oportunidadeId))
                .hasSize(2);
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

    private long criarVeiculo(String token) throws Exception {
        String body = """
                {
                  "marca": "Toyota",
                  "modelo": "Corolla",
                  "versao": "XEi 2.0",
                  "anoFabricacao": 2021,
                  "anoModelo": 2021,
                  "km": 48000,
                  "cambio": "AUTOMATICO",
                  "combustivel": "FLEX",
                  "precoVenda": 89900.00
                }
                """;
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

    private String publicarAnuncio(String token, long veiculoId) throws Exception {
        String resp = mockMvc.perform(post("/api/v1/crm/anuncios/publicar")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"veiculoId\":" + veiculoId + "}"))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(resp).get("slug").asText();
    }

    private record StoreAuth(String accessToken, long lojaId) {
    }
}
