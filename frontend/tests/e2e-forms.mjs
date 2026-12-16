import { describe, it } from "node:test";
import assert from "node:assert/strict";

const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:3000";
const API_URL = process.env.API_URL ?? "http://localhost:8080/api/v1";

const ROUTES = [
  "/",
  "/busca",
  "/entrar",
  "/anunciar",
  "/meus-anuncios",
  "/loja/zuvvi-verificada",
  "/crm",
  "/crm/estoque",
  "/crm/estoque/novo",
  "/crm/anuncios",
  "/crm/leads",
  "/crm/funil",
  "/crm/clientes",
  "/crm/equipe",
  "/crm/plano",
  "/representante",
  "/admin",
];

describe("ZUVVI Frontend — Todas as rotas do MVP", () => {
  for (const route of ROUTES) {
    it(`GET ${route} responde 200 sem erro de aplicação`, async () => {
      const res = await fetch(`${FRONTEND_URL}${route}`);
      assert.equal(res.status, 200, `Esperado 200 em ${route}, recebido ${res.status}`);
      const html = await res.text();
      assert.ok(html.includes("ZUVVI"), `Página ${route} deve renderizar marca ZUVVI`);
      assert.ok(!html.includes("Application error"), `Página ${route} contém Application error`);
    });
  }
});

describe("ZUVVI E2E — Todos os formulários e CRUDs integrados", () => {
  it("Fluxo completo Loja -> Veículo -> Anúncio -> Lead -> Funil -> Proposta -> Venda -> Plano", async () => {
    const suffix = Date.now();
    const cnpj = String(10000000000000 + (suffix % 89999999999999));
    const email = `e2e-loja-${suffix}@zuvvi.test`;

    // 1. Segurança: sem token retorna 401
    const unauthRes = await fetch(`${API_URL}/crm/veiculos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(unauthRes.status, 401);

    // 2. Cadastro Loja (/entrar)
    const cadRes = await fetch(`${API_URL}/auth/cadastro/loja`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razaoSocial: `Loja E2E ${suffix} Ltda`,
        nomeFantasia: `Loja E2E ${suffix}`,
        cnpj,
        emailLoja: email,
        cidade: "Registro",
        uf: "SP",
        nomeResponsavel: "Tester E2E",
        emailResponsavel: email,
        senha: "SenhaForte@123",
        aceiteTermos: true,
      }),
    });
    assert.equal(cadRes.status, 201);
    const auth = await cadRes.json();
    assert.ok(auth.accessToken);
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.accessToken}`,
    };

    // 3. Novo Veículo (/crm/estoque/novo)
    const veiRes = await fetch(`${API_URL}/crm/veiculos`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        marca: "Toyota",
        modelo: "Corolla",
        versao: "XEi 2.0",
        placa: "E2E1A23",
        anoFabricacao: 2021,
        anoModelo: 2021,
        km: 42000,
        cambio: "AUTOMATICO",
        combustivel: "FLEX",
        precoVenda: 109900,
      }),
    });
    assert.equal(veiRes.status, 201);
    const veiculo = await veiRes.json();

    // 4. Publicar Anúncio (/crm/anuncios)
    const pubRes = await fetch(`${API_URL}/crm/anuncios/publicar`, {
      method: "POST",
      headers,
      body: JSON.stringify({ veiculoId: veiculo.id }),
    });
    assert.equal(pubRes.status, 201);
    const anuncio = await pubRes.json();

    // 5. Página do veículo (/veiculo/[slug]) + Contato mascarado
    const detPageRes = await fetch(`${FRONTEND_URL}/veiculo/${anuncio.slug}`);
    assert.equal(detPageRes.status, 200);

    const contatoRes = await fetch(`${API_URL}/public/anuncios/${anuncio.slug}/contato`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Comprador E2E",
        email: `comp-${suffix}@zuvvi.test`,
        telefone: "13999990000",
        origem: "REVELAR_TELEFONE",
        consentimentoLgpd: true,
      }),
    });
    assert.equal(contatoRes.status, 201);
    const contato = await contatoRes.json();
    assert.equal(contato.telefoneRevelado, true);

    // 6. Funil Kanban (/crm/funil) + Mover Etapa + Proposta (/crm/clientes) + Venda
    const funilRes = await fetch(`${API_URL}/crm/funil`, { headers });
    assert.equal(funilRes.status, 200);
    const funil = await funilRes.json();
    assert.ok(funil.etapas.length >= 2);

    const moveRes = await fetch(`${API_URL}/crm/oportunidades/${contato.oportunidadeId}/etapa`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ etapaId: funil.etapas[1].id }),
    });
    assert.equal(moveRes.status, 200);

    const propRes = await fetch(`${API_URL}/crm/propostas`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        oportunidadeId: contato.oportunidadeId,
        veiculoId: veiculo.id,
        valorProposto: 108000,
        entrada: 30000,
        condicoes: "Validade de 7 dias",
      }),
    });
    assert.equal(propRes.status, 201);

    const vendaRes = await fetch(`${API_URL}/crm/vendas`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        oportunidadeId: contato.oportunidadeId,
        veiculoId: veiculo.id,
        valorVenda: 108000,
        formaPagamento: "PIX",
      }),
    });
    assert.equal(vendaRes.status, 201);

    // 7. Assinar Plano CRM (/crm/plano)
    const planoRes = await fetch(`${API_URL}/crm/assinaturas/assinar-crm`, {
      method: "POST",
      headers,
      body: JSON.stringify({ gateway: "ASAAS" }),
    });
    assert.equal(planoRes.status, 201);
  });

  it("Fluxo Particular (/entrar + /anunciar + /meus-anuncios) e Representante (/entrar + /representante)", async () => {
    const suffix = Date.now();

    // Particular
    const emailPart = `e2e-part-${suffix}@zuvvi.test`;
    const partCad = await fetch(`${API_URL}/auth/cadastro/particular`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Particular E2E",
        email: emailPart,
        senha: "SenhaForte@123",
        aceiteTermos: true,
      }),
    });
    assert.equal(partCad.status, 201);
    const partAuth = await partCad.json();

    const partPub = await fetch(`${API_URL}/particular/anuncios`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${partAuth.accessToken}`,
      },
      body: JSON.stringify({
        marca: "Volkswagen",
        modelo: "Polo",
        versao: "Highline",
        anoFabricacao: 2022,
        anoModelo: 2022,
        km: 25000,
        cambio: "AUTOMATICO",
        combustivel: "FLEX",
        preco: 89900,
        cidade: "Registro",
        uf: "SP",
      }),
    });
    assert.equal(partPub.status, 201);

    // Representante
    const emailRep = `e2e-rep-${suffix}@zuvvi.test`;
    const repCad = await fetch(`${API_URL}/public/representantes/cadastro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome: "Representante E2E",
        email: emailRep,
        senha: "SenhaForte@123",
        codigoIndicacao: `REP${String(suffix).slice(-6)}`,
        tipoPessoa: "PJ",
        documento: String(10000000000000 + ((suffix + 77) % 89999999999999)),
      }),
    });
    assert.equal(repCad.status, 201);

    const repLogin = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: emailRep, senha: "SenhaForte@123" }),
    });
    assert.equal(repLogin.status, 200);
    const repAuth = await repLogin.json();

    const extRes = await fetch(`${API_URL}/representante/extrato`, {
      headers: { Authorization: `Bearer ${repAuth.accessToken}` },
    });
    assert.equal(extRes.status, 200);
    const extrato = await extRes.json();
    assert.ok(extrato.codigoIndicacao);
  });
});
