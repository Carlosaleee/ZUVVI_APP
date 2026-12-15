---
type: project
created: 2026-12-15
updated: 2026-12-15
---

# Contexto Consolidado — ZUVVI

## Documentos Base
- `Planejamento/ZUVVI_Proposta_Tecnica_Completa.pdf` (v2.0 — 42 módulos fatiados em 3 fases + entregas transversais)
- `Planejamento/ZUVVI_Anexo_TI_Equipe_Aplicacoes_APIs_Ferramentas.pdf`
- `BancoDados/DiagramaER/` (overview + subdomínios)
- `BancoDados/sql/V1__init_zuvvi.sql` e `V2__seed_mvp_base.sql` (aplicados no MySQL 8.4.8 local, schema `zuvvi`)
- `WireFrame/SVG/` (24 wireframes MVP) e Figma `https://www.figma.com/design/decAZmtRk0R4593fxOB8wG`

## Escopo por Fases
- **Fase 1 (Core MVP, ~16 sem + 3 sem Fase 0):** 12 módulos (`01` Dashboard, `02` Leads, `03` Clientes, `04` Funil, `07` Propostas básicas, `08` Vendas, `11` Estoque, `12` Anúncios, `13` FIPE, `21` Equipes, `25` Usuários/permissões, `29` Marketplace ZUVVI) + transversais (multi-tenancy, SEO, telefone mascarado, moderação, billing/assinaturas, limites 20/40, Portal do Representante, motor de comissões v1, auditoria mínima, LGPD).
- **Fase 2 (Retenção e produtividade):** 20 módulos (WhatsApp Cloud API, Tarefas, Test-drive, Pós-venda, Avaliação, Estoque terceiros, Documental, Inteligência de estoque, Financeiro, Lucratividade, Comissões equipe, Metas, Relatórios, Auditoria completa, IA com cotas, Automações, Migração CRMs, Radar, ZUVVI Match, Diretor comercial virtual). Abertura em escala dos representantes só após Gate 2.
- **Fase 3 (Ecossistema e receitas):** 10 módulos dependentes de contratos/homologações (Gestão fiscal/NFS-e, Portais externos, API pública, RENAVE, Troca Inteligente, Rede de negócios, Propostas a particulares com consentimento, Financiamento, Seguros/consórcios, Passaporte digital).

## Regras Críticas Validadas
- **Planos:** `LOJISTA_GRATUITO` (R$ 0, 20 anúncios) | `CRM_COMPLETO` (R$ 399/mês, 40 anúncios) | Particular (até 10 fotos).
- **Comissões:** 50% da 1ª mensalidade (R$ 199,50) + 10% da 2ª à 12ª (R$ 39,90/mês) = R$ 638,40 por loja em 12 meses. Carência padrão de 30 dias. Sem comissão vitalícia.
- **Banco MySQL 8.4:** 57 tabelas, 133 FKs, `VARCHAR` + `CHECK` em vez de `ENUM`, `` `lead` `` escapado entre crases, `POINT SRID 4326` + `SPATIAL INDEX` em `loja` e `anuncio`.
