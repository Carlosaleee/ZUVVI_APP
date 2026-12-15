# ZUVVI — Ecossistema Automotivo

Plataforma integrada para o mercado automotivo brasileiro composta por três motores complementares:
1. **Marketplace Gratuito** — aquisição orgânica de compradores, particulares e lojistas (SEO técnico, busca geoespacial e telefone mascarado).
2. **CRM Automotivo SaaS** — gestão de estoque com Tabela FIPE, leads, funil Kanban, propostas, vendas e inteligência comercial (`R$ 399/mês` por loja).
3. **Rede Comercial Nacional** — portal de representantes remunerados por resultado (`50%` na 1ª mensalidade + `10%` da 2ª à 12ª, totalizando `R$ 638,40` por loja em 12 meses), com livro razão imutável de comissões.

---

## Visão Geral da Arquitetura

- **Backend:** Monólito modular em **Java (LTS 21) + Spring Boot**, Spring Security (JWT + refresh token rotativo + 2FA), Spring Data JPA/Hibernate, **Flyway** e testes de fronteira de módulos com **ArchUnit**.
- **Banco de Dados:** **MySQL 8.4** (schema `zuvvi`, `57` tabelas, `133` chaves estrangeiras, multi-tenancy por `loja_id`).
- **Cache e Filas Leves:** **Redis** (FIPE, cache de páginas, cotas de IA, rate limiting, revogação de sessão) + padrão **Transactional Outbox** (`outbox_evento`) no MySQL.
- **Front-end:** **Next.js (React) + Tailwind CSS** — Marketplace público (SSR/ISR + `schema.org` + Core Web Vitals) e Área autenticada (CRM, Portal do Representante e Admin ZUVVI).
- **Mídia e IA:** Object Storage (S3/R2) + CDN com upload via URL pré-assinada; **Google Gemini API** com cotas por loja; **n8n** restrito a automações não críticas.

---

## Estrutura do Repositório

```text
ZUVVI_APP/
├── AGENTS.md                  # Guia operacional (Método Fable + regras ZUVVI)
├── DESIGN.md                  # Tokens visuais, tipografia, raios e acessibilidade (WCAG 2.1 AA)
├── LICENSE                    # Licença do repositório
├── .agents/                   # Agentes especialistas, skills (zuvvi-domain, zuvvi-mysql-flyway), regras e scripts
├── ApresentacaoCliente/       # Apresentação institucional e comercial (28 slides)
├── BancoDados/
│   ├── DiagramaER/            # Diagramas ER (visão geral e subdomínios)
│   └── sql/
│       ├── V1__init_zuvvi.sql # Migração Flyway inicial (57 tabelas, 133 FKs, índices)
│       └── V2__seed_mvp_base.sql # Planos, limites (20/40), RBAC, regra de comissão v1 e feature flags
├── Planejamento/
│   ├── ZUVVI_Proposta_Tecnica_Completa.pdf
│   └── ZUVVI_Anexo_TI_Equipe_Aplicacoes_APIs_Ferramentas.pdf
└── WireFrame/
    ├── SVG/                   # 24 wireframes MVP em SVG editável
    ├── ZUVVI_Wireframes_MVP_Figma_SVG.zip
    └── ZUVVI_Wireframes_MVP_Slides.pdf
```

---

## Banco de Dados (`zuvvi` — MySQL 8.4)

O schema foi estruturado em **8 domínios** (`57` tabelas e `133` FKs):

| Domínio | Tabelas | Destaques |
|---|---|---|
| **Identidade e Tenancy** | 15 | `loja`, `usuario`, `usuario_mfa_codigo_recuperacao`, RBAC (`papel`, `permissao`, `convite`, `sessao`), LGPD (`consentimento`, `registro_acesso`, `solicitacao_titular`), `feature_flag` |
| **Estoque, FIPE e Mídia** | 6 | `veiculo`, `veiculo_foto`, `veiculo_status_hist`, `fipe_cache`, `midia`, `importacao` |
| **Marketplace** | 6 | `perfil_loja`, `anuncio`, `anuncio_midia`, `favorito`, `denuncia`, `moderacao` |
| **Leads e CRM** | 9 | `cliente`, `` `lead` ``, `lead_evento`, `funil`, `etapa`, `oportunidade`, `oportunidade_historico`, `proposta`, `venda` |
| **Assinaturas e Billing** | 8 | `plano`, `plano_direito`, `assinatura`, `fatura`, `pagamento`, `evento_gateway`, `uso_direito`, `outbox_evento` |
| **Representantes e Comissões** | 8 | `representante`, `regra_comissao`, `vinculo_assinatura`, `repasse`, `lancamento_comissao`, `lancamento_estado_hist`, `conciliacao_diaria`, `conciliacao_divergencia` |
| **IA e Cotas** | 3 | `cota_ia`, `analise_ia`, `uso_ia` |
| **Auditoria e Notificações** | 2 | `auditoria_evento`, `notificacao` |

### Decisões de Modelagem Aplicadas
- `VARCHAR` + `CHECK` em vez de `ENUM` nativo do MySQL para facilitar evoluções via Flyway.
- Geolocalização com `POINT SRID 4326` + `SPATIAL INDEX` em `loja` e `anuncio`, além de `FULLTEXT` em `anuncio`.
- Índices de consulta do CRM iniciando por `loja_id` para performance e isolamento multi-tenant.
- PII sensível criptografada (`*_enc`) com hash determinístico (`*_hash CHAR(64)`) para busca e deduplicação.

---

## Roadmap em Fases (42 Módulos)

- **Fase 0 — Descoberta e Fundação (3 sem):** refinamento do backlog, decisões de negócio, ADRs, CI/CD e ambiente base.
- **Fase 1 — Core MVP (16 sem):** 12 módulos (`01` Dashboard, `02` Leads, `03` Clientes, `04` Funil, `07` Propostas básicas, `08` Vendas, `11` Estoque, `12` Anúncios, `13` FIPE, `21` Equipes, `25` Usuários/Permissões, `29` Marketplace) + entregas transversais (multi-tenancy, SEO, telefone mascarado, billing, Portal do Representante, motor de comissões v1, LGPD). **Gate 1** libera o piloto.
- **Fase 2 — Retenção e Produtividade (20 sem, em paralelo ao piloto):** 20 módulos (WhatsApp Cloud API, financeiro/lucratividade, metas, tarefas, test-drive, pós-venda, importadores de CRM, IA com cotas e auditoria completa). **Gate 2** libera a expansão com representantes.
- **Fase 3 — Ecossistema e Novas Receitas (25 sem):** 10 módulos dependentes de contratos e homologações (RENAVE, gestão fiscal/NFS-e, portais externos, API pública, financiamento, seguros, Troca Inteligente, Rede de negócios, Propostas a particulares, Passaporte digital).

---

## Design System & Protótipo (Figma)

- **Especificação local:** [DESIGN.md](DESIGN.md)
- **Arquivo Figma (Design System + Protótipo Navegável):** [ZUVVI Wireframes MVP](https://www.figma.com/design/decAZmtRk0R4593fxOB8wG)
- **Modo Apresentação (Play):** [Abrir Protótipo](https://www.figma.com/proto/decAZmtRk0R4593fxOB8wG?node-id=6-3&starting-point-node-id=6%3A3)

---

## Como Executar o Banco Localmente (MySQL 8.4)

```sql
CREATE DATABASE IF NOT EXISTS zuvvi
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Em seguida, execute na ordem:
1. `BancoDados/sql/V1__init_zuvvi.sql`
2. `BancoDados/sql/V2__seed_mvp_base.sql`
