---
trigger: always_on
---

# Regras de Arquitetura ZUVVI

Regras específicas do ecossistema **ZUVVI** que complementam o protocolo base do `.agents`.

## 1. Backend (Java + Spring Boot — Monólito Modular)
- Respeitar fronteiras por módulo de domínio (`identidade`, `estoque`, `marketplace`, `leads_crm`, `billing`, `representantes`, `ia`, `auditoria`). Comunicação entre módulos apenas por interfaces internas e eventos de domínio (`outbox_evento` para eventos críticos).
- **Multi-tenancy:** extrair `loja_id` do JWT para o contexto de requisição e aplicar filtro automático na camada de dados. Repositórios cross-tenant (busca pública do marketplace, admin ZUVVI, conciliação global) devem ficar isolados e explicitamente nomeados.
- **Precisão financeira:** usar `BigDecimal` com 2 casas decimais (`RoundingMode.HALF_UP`) para mensalidades, taxas e comissões. Nunca usar `float` ou `double`.
- **Idempotência:** todo webhook de gateway (`evento_gateway`) deve ser gravado com chave única `(gateway, evento_externo_id)` antes do processamento.
- **Livro de comissões:** nunca atualizar ou apagar `lancamento_comissao` para estornos — criar novo registro com `tipo = 'REVERSAO'`, valor negativo e `lancamento_origem_id`.

## 2. Banco de Dados (MySQL 8.4 + Flyway)
- Toda alteração de schema deve gerar nova migração versionada (`V3__...sql`, `V4__...sql`) compatível com `V1__init_zuvvi.sql`.
- Usar `VARCHAR` + `CHECK` em vez de `ENUM` nativo do MySQL.
- A tabela `` `lead` `` usa palavra reservada no MySQL 8: sempre escapar com crases em SQL nativo.
- Índices de consulta do CRM devem começar por `loja_id`.

## 3. Front-end (Next.js + Tailwind + SEO + Acessibilidade)
- Páginas públicas do Marketplace (`/`, `/busca`, `/veiculo/[slug]`, `/loja/[slug]`) devem usar **SSR/ISR**, URLs semânticas, `schema.org` (`Vehicle` / `Offer`) e metas de Core Web Vitals (`LCP < 2.5s`, `CLS < 0.1` em 4G).
- **Telefone mascarado:** nunca enviar ou renderizar telefone real do anunciante no HTML inicial ou em endpoints públicos sem registro prévio do lead + proteção anti-robô.
- Seguir estritamente os tokens de `DESIGN.md` e acessibilidade **WCAG 2.1 AA**.

## 4. Segurança e LGPD
- 2FA obrigatório para `ADMIN_ZUVVI`, `LOJA_DONO` e `REPRESENTANTE`.
- Senhas com Argon2 ou bcrypt; segredos nunca no repositório.
- Campos PII sensíveis (`telefone_enc`, `cpf_enc`, `documento_enc`) criptografados em repouso com hash determinístico (`*_hash`) apenas para busca/deduplicação.
- Registrar consentimentos em `consentimento` e logs de acesso em `registro_acesso`.
