---
name: zuvvi-domain
description: >-
  Regras de negócio críticas do ecossistema ZUVVI (Marketplace, CRM, Billing e Rede Comercial).
  Use ao implementar ou revisar limites de anúncios, telefone mascarado, motor de comissões,
  fases do MVP, cotas de IA ou conformidade LGPD.
---

# Domínio de Negócio — ZUVVI

## 1. Planos, Limites e Direitos (`entitlements`)
- **`LOJISTA_GRATUITO`** (`R$ 0,00`): até **20 anúncios ativos**; sem acesso ao CRM completo.
- **`CRM_COMPLETO`** (`R$ 399,00/mês`): até **40 anúncios ativos** + acesso completo ao CRM + cota mensal de IA (`100` chamadas iniciais).
- **Particular:** até **10 fotos por anúncio**; exige verificação de celular (`verificacao_celular`).
- Toda publicação de anúncio deve validar `uso_direito` / `plano_direito` **dentro da mesma transação** que ativa o anúncio, com lock/contagem protegida contra concorrência. Excedente bloqueia nova publicação.

## 2. Telefone Mascarado e Leads
- No MVP, o telefone real do anunciante **nunca aparece no HTML ou resposta pública** de listagem/detalhe.
- Fluxo de revelação: clique em "Ver telefone" ou "WhatsApp" → proteção anti-robô + registro de `lead` + `lead_evento` + `consentimento` → liberação do contato.

## 3. Motor de Comissões do Representante
- **Regra v1:** `50%` da 1ª mensalidade (`R$ 199,50`) + `10%` da 2ª à 12ª (`R$ 39,90/mês`), teto de `12` pagamentos válidos (`R$ 638,40` no ano; sem comissão vitalícia).
- **Gatilho:** comissão nasce **somente** de `pagamento` com `status = 'CONFIRMADO'` (via webhook idempotente em `evento_gateway`).
- **Imutabilidade:** `lancamento_comissao` nunca sofre `UPDATE`/`DELETE` nos valores. Estorno/chargeback cria novo lançamento `tipo = 'REVERSAO'` com valor negativo e `lancamento_origem_id`.
- **Carência e Repasse:** carência padrão de `30` dias (`A_LIBERAR` → `DISPONIVEL`). Repasse bloqueado se `representante.status_fiscal != 'REGULAR'` ou sem documento fiscal anexado (`repasse.documento_fiscal_midia_id`).
- **Conciliação:** rotina diária (`conciliacao_diaria` + `conciliacao_divergencia`) conferindo pagamentos × assinaturas × lançamentos.

## 4. IA com Custo Sob Controle (Fase 2)
- Contabilizar uso em `cota_ia`, `uso_ia` e cachear por hash em `analise_ia`.
- Avisar loja aos `80%` (`alerta_80_enviado`) e pausar/degradar aos `100%`.

## 5. Fronteira de Fases
- **Fase 1 (Core MVP):** 12 módulos (`01–04, 07–08, 11–13, 21, 25, 29`) + transversais (multi-tenancy, SEO, telefone mascarado, moderação, billing, Portal do Representante, comissões v1, auditoria mínima, LGPD).
- **Fase 2:** 20 módulos (WhatsApp Cloud API, IA, financeiro/lucratividade, metas, tarefas/test-drive/pós-venda, importadores CRM, auditoria completa).
- **Fase 3:** 10 módulos dependentes de contratos/homologações (RENAVE, NFS-e, portais externos, API pública, financiamento, seguros, Troca Inteligente, Rede de negócios, Propostas a particulares, Passaporte digital).
