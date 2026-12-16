const API_URL = process.env.API_URL ?? "http://localhost:8080/api/v1";
const DEMO_PASS = "Zuvvi@2026";

async function postJson(path, body, token) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, data: json };
}

async function getOrLoginLoja(loja) {
  const reg = await postJson("/auth/cadastro/loja", {
    ...loja,
    senha: DEMO_PASS,
    aceiteTermos: true,
  });
  if (reg.status === 201) return reg.data;

  const login = await postJson("/auth/login", {
    email: loja.emailResponsavel,
    senha: DEMO_PASS,
  });
  if (login.status !== 200) {
    throw new Error(`Falha ao autenticar loja ${loja.emailResponsavel}: ${JSON.stringify(login)}`);
  }
  return login.data;
}

async function main() {
  console.log("Iniciando seed de demonstração ZUVVI...");

  // 1. Representante
  const repEmail = "representante@zuvvi.com.br";
  await postJson("/public/representantes/cadastro", {
    nome: "Marcos Oliveira (Representante)",
    email: repEmail,
    senha: DEMO_PASS,
    codigoIndicacao: "REPZUVVI",
    tipoPessoa: "PJ",
    documento: "44555666000110",
  });
  console.log("✓ Representante pronto:", repEmail, "(código REPZUVVI)");

  // 2. Lojas
  const lojas = [
    {
      razaoSocial: "Vale Motors Multimarcas Ltda",
      nomeFantasia: "Vale Motors",
      cnpj: "11222333000181",
      emailLoja: "contato@valemotors.com.br",
      cidade: "Registro",
      uf: "SP",
      latitude: -24.4872,
      longitude: -47.8439,
      nomeResponsavel: "Ricardo Mendes",
      emailResponsavel: "contato@valemotors.com.br",
      veiculos: [
        { marca: "Toyota", modelo: "Corolla", versao: "XEi 2.0 Flex", placa: "VAL1A21", anoFabricacao: 2021, anoModelo: 2021, km: 42000, cambio: "AUTOMATICO", combustivel: "FLEX", valorFipe: 114500, precoVenda: 109900 },
        { marca: "Jeep", modelo: "Compass", versao: "Longitude T270", placa: "VAL2B22", anoFabricacao: 2022, anoModelo: 2022, km: 28500, cambio: "AUTOMATICO", combustivel: "FLEX", valorFipe: 142500, precoVenda: 138900 },
        { marca: "Chevrolet", modelo: "Onix", versao: "LTZ 1.0 Turbo", placa: "VAL3C19", anoFabricacao: 2019, anoModelo: 2019, km: 64000, cambio: "AUTOMATICO", combustivel: "FLEX", valorFipe: 52000, precoVenda: 48900 },
        { marca: "BYD", modelo: "Dolphin", versao: "GS 180EV", placa: "VAL4D24", anoFabricacao: 2024, anoModelo: 2024, km: 7200, cambio: "AUTOMATICO", combustivel: "ELETRICO", valorFipe: 144000, precoVenda: 139800 },
        { marca: "Fiat", modelo: "Toro", versao: "Volcano 2.0 Diesel 4x4", placa: "VAL5E21", anoFabricacao: 2021, anoModelo: 2021, km: 53000, cambio: "AUTOMATICO", combustivel: "DIESEL", valorFipe: 139000, precoVenda: 134900 },
      ],
    },
    {
      razaoSocial: "Litoral Veículos Premium Ltda",
      nomeFantasia: "Litoral Veículos",
      cnpj: "22333444000192",
      emailLoja: "vendas@litoralveiculos.com.br",
      cidade: "Santos",
      uf: "SP",
      latitude: -23.9608,
      longitude: -46.3336,
      nomeResponsavel: "Fernanda Costa",
      emailResponsavel: "vendas@litoralveiculos.com.br",
      veiculos: [
        { marca: "Honda", modelo: "Civic", versao: "Touring 1.5 Turbo", placa: "LIT1A20", anoFabricacao: 2020, anoModelo: 2020, km: 39000, cambio: "CVT", combustivel: "GASOLINA", valorFipe: 128000, precoVenda: 124900 },
        { marca: "Volkswagen", modelo: "Polo", versao: "Highline 200 TSI", placa: "LIT2B23", anoFabricacao: 2023, anoModelo: 2023, km: 18400, cambio: "AUTOMATICO", combustivel: "FLEX", valorFipe: 95000, precoVenda: 92500 },
        { marca: "Nissan", modelo: "Kicks", versao: "Exclusive 1.6 CVT", placa: "LIT3C22", anoFabricacao: 2022, anoModelo: 2022, km: 31200, cambio: "CVT", combustivel: "FLEX", valorFipe: 108000, precoVenda: 104500 },
      ],
    },
    {
      razaoSocial: "Auto Estrada Seminovos S.A.",
      nomeFantasia: "Auto Estrada",
      cnpj: "33444555000103",
      emailLoja: "gerencia@autoestrada.com.br",
      cidade: "Sorocaba",
      uf: "SP",
      latitude: -23.5015,
      longitude: -47.4526,
      nomeResponsavel: "Eduardo Lima",
      emailResponsavel: "gerencia@autoestrada.com.br",
      veiculos: [
        { marca: "Hyundai", modelo: "HB20", versao: "Comfort Plus 1.0", placa: "EST1A18", anoFabricacao: 2018, anoModelo: 2018, km: 72000, cambio: "MANUAL", combustivel: "FLEX", valorFipe: 49200, precoVenda: 46500 },
        { marca: "Ford", modelo: "Ranger", versao: "XLT 3.2 4x4 Diesel", placa: "EST2B20", anoFabricacao: 2020, anoModelo: 2020, km: 68000, cambio: "AUTOMATICO", combustivel: "DIESEL", valorFipe: 175000, precoVenda: 168900 },
        { marca: "Chevrolet", modelo: "Tracker", versao: "Premier 1.2 Turbo", placa: "EST3C23", anoFabricacao: 2023, anoModelo: 2023, km: 14900, cambio: "AUTOMATICO", combustivel: "FLEX", valorFipe: 124000, precoVenda: 119900 },
      ],
    },
  ];

  const publicSlugsVale = [];
  const valeVehicleIds = [];
  let valeToken = "";

  for (const loja of lojas) {
    const auth = await getOrLoginLoja(loja);
    const token = auth.accessToken;
    if (loja.nomeFantasia === "Vale Motors") valeToken = token;

    for (const v of loja.veiculos) {
      const veiRes = await postJson("/crm/veiculos", v, token);
      if (veiRes.status === 201) {
        const pubRes = await postJson("/crm/anuncios/publicar", { veiculoId: veiRes.data.id }, token);
        if (loja.nomeFantasia === "Vale Motors" && pubRes.status === 201) {
          valeVehicleIds.push(veiRes.data.id);
          publicSlugsVale.push(pubRes.data.slug);
        }
      }
    }
    console.log(`✓ Loja pronta: ${loja.nomeFantasia} (${loja.emailResponsavel})`);
  }

  // 3. Particular + 2 anúncios particulares
  const partEmail = "particular@zuvvi.com.br";
  let partAuth = await postJson("/auth/cadastro/particular", {
    nome: "Ana Beatriz (Particular)",
    email: partEmail,
    senha: DEMO_PASS,
    aceiteTermos: true,
  });
  if (partAuth.status !== 201) {
    partAuth = await postJson("/auth/login", { email: partEmail, senha: DEMO_PASS });
  }
  const partToken = partAuth.data.accessToken;

  const partAnuncios = [
    {
      marca: "Honda",
      modelo: "HR-V",
      versao: "EXL 1.8",
      anoFabricacao: 2021,
      anoModelo: 2021,
      km: 37500,
      cambio: "CVT",
      combustivel: "FLEX",
      preco: 116000,
      cidade: "Registro",
      uf: "SP",
      descricao: "Única dona, revisões em concessionária Honda.",
    },
    {
      marca: "Volkswagen",
      modelo: "Gol",
      versao: "1.6 MSI",
      anoFabricacao: 2019,
      anoModelo: 2019,
      km: 58000,
      cambio: "MANUAL",
      combustivel: "FLEX",
      preco: 47500,
      cidade: "Santos",
      uf: "SP",
      descricao: "IPVA pago, pneus novos.",
    },
  ];
  for (const pa of partAnuncios) {
    await postJson("/particular/anuncios", pa, partToken);
  }
  console.log("✓ Particular pronto:", partEmail);

  // 4. Leads, Clientes, Oportunidades no Funil e Propostas para Vale Motors
  const compradores = [
    { nome: "Juliana Martins", email: "juliana.martins@email.com", telefone: "13991112233", etapaIndex: 0, valorProposta: null },
    { nome: "Lucas Ferreira", email: "lucas.ferreira@email.com", telefone: "13992223344", etapaIndex: 1, valorProposta: 107500 },
    { nome: "Mariana Souza", email: "mariana.souza@email.com", telefone: "13993334455", etapaIndex: 2, valorProposta: 135000 },
    { nome: "Pedro Henrique", email: "pedro.henrique@email.com", telefone: "13994445566", etapaIndex: 3, valorProposta: 47000 },
    { nome: "Camila Rocha", email: "camila.rocha@email.com", telefone: "13995556677", etapaIndex: 2, valorProposta: 136500 },
  ];

  const funilRes = await fetch(`${API_URL}/crm/funil`, {
    headers: { Authorization: `Bearer ${valeToken}` },
  });
  const funil = await funilRes.json();

  for (let i = 0; i < compradores.length && i < publicSlugsVale.length; i++) {
    const c = compradores[i];
    const slug = publicSlugsVale[i];
    const veiculoId = valeVehicleIds[i];

    const contatoRes = await postJson(`/public/anuncios/${slug}/contato`, {
      nome: c.nome,
      email: c.email,
      telefone: c.telefone,
      origem: "REVELAR_TELEFONE",
      mensagem: `Tenho interesse no veículo e gostaria de simular financiamento.`,
      consentimentoLgpd: true,
    });

    const opId = contatoRes.data?.oportunidadeId;
    if (opId && funil.etapas?.[c.etapaIndex]) {
      await fetch(`${API_URL}/crm/oportunidades/${opId}/etapa`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${valeToken}`,
        },
        body: JSON.stringify({ etapaId: funil.etapas[c.etapaIndex].id }),
      });
    }

    if (opId && c.valorProposta) {
      await postJson(
        "/crm/propostas",
        {
          oportunidadeId: opId,
          veiculoId,
          valorProposto: c.valorProposta,
          entrada: 25000,
          parcelas: 48,
          condicoes: "Financiamento em 48x com entrada de R$ 25.000",
        },
        valeToken
      );
    }
  }
  console.log("✓ Leads, clientes, oportunidades no funil e propostas criados para Vale Motors!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
