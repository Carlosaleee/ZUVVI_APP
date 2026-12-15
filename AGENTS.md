# AGENTS.md — Ecossistema ZUVVI

Guia operacional do repositório **ZUVVI** (Marketplace gratuito + CRM automotivo SaaS + Rede Comercial de representantes).

## Stack e Verdades do Projeto
- **Backend:** Monólito modular em **Java (LTS 21) + Spring Boot**, Spring Security (JWT + refresh token rotativo + 2FA), Spring Data JPA/Hibernate, **Flyway**, ArchUnit para fronteiras de módulo.
- **Banco de Dados:** **MySQL 8.4** (schema `zuvvi`, `57` tabelas, `133` FKs). Migrações em `BancoDados/sql/` (`V1__init_zuvvi.sql`, `V2__seed_mvp_base.sql`).
- **Cache e Filas Leves:** **Redis** (FIPE, páginas, cotas de IA, rate limit, revogação de sessão). Eventos críticos usam `outbox_evento` no MySQL.
- **Front-end:** **Next.js (React) + Tailwind CSS** — Marketplace público (SSR/ISR + SEO técnico + Core Web Vitals) e Área autenticada (CRM, Portal do Representante, Admin).
- **Mídia e IA:** Object Storage (S3/R2) + CDN com upload via URL pré-assinada; **Google Gemini API** com cotas por loja; **n8n** apenas para automações não críticas.
- **Design System e Protótipo:** `DESIGN.md` na raiz + Figma (`decAZmtRk0R4593fxOB8wG`).

## Regras Inegociáveis
1. **Multi-tenancy por construção:** toda entidade de negócio tem `loja_id` com filtro automático de tenant; repositórios cross-tenant (marketplace público, billing global, comissões, FIPE) são isolados e explícitos.
2. **Motor de comissões imutável:** `lancamento_comissao` é append-only; estorno/chargeback gera `REVERSAO` negativa ligada a `lancamento_origem_id`. Valores sempre em `BigDecimal` / `DECIMAL`.
3. **Limites de plano:** verificação transacional contra concorrência (`20` anúncios no plano gratuito, `40` no CRM).
4. **Telefone mascarado e LGPD:** telefone real nunca no HTML/API pública do marketplace; PII sensível criptografada (`*_enc` + `*_hash`).
5. **MySQL 8.4:** usar `VARCHAR` + `CHECK` (nunca `ENUM`), escapar `` `lead` `` entre crases em SQL bruto, evoluir schema apenas via novas migrações Flyway (`V3__...sql`).

## Fluxo de Trabalho (Método Fable + AG Kit)
1. **Leia `.agents/memory/MEMORY.md`** e `.agents/rules/zuvvi-architecture-rules.md` antes de implementar.
2. **Ative o agente e a skill certa** (ex.: `backend-specialist` + `zuvvi-domain` + `zuvvi-mysql-flyway`; `frontend-specialist` + `design-spec` + `nextjs-react-expert`).
3. **UI exige `DESIGN.md`:** nunca escreva componentes/páginas fora dos tokens de `DESIGN.md`.
4. **Validação:** toda mudança deve ser verificada (compilação, testes, migração Flyway ou auditoria) antes de concluir.
