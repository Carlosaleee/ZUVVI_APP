# Arquitetura do `.agents/` — Ecossistema ZUVVI

Configuração de agentes, regras, skills e workflows adaptada especificamente para a **ZUVVI** (Java 21/Spring Boot + MySQL 8.4 + Next.js/Tailwind + Figma).

## Estrutura
```plaintext
d:\ZUVVI_APP\
├── AGENTS.md                  # Guia portátil do projeto (Método Fable + ZUVVI)
├── DESIGN.md                  # Tokens e regras visuais (sincronizado com Figma)
└── .agents\
    ├── ARCHITECTURE.md        # Este índice
    ├── agent\                 # 23 agentes especialistas (backend, frontend e database adaptados para ZUVVI)
    ├── skills\                # 45 skills (incluindo zuvvi-domain e zuvvi-mysql-flyway)
    ├── rules\                 # 8 regras (incluindo zuvvi-architecture-rules.md always_on)
    ├── memory\                # Memória persistente (MEMORY.md, zuvvi-context.md, project-conventions.md)
    ├── workflows\             # 14 workflows (/plan, /create, /test, /verify, etc.)
    └── scripts\               # 4 scripts de validação (checklist.py, verify_all.py, session_manager.py, auto_preview.py)
```

## Agentes e Skills Principais para ZUVVI
- **Backend (`backend-specialist`):** Java 21, Spring Boot, Spring Security (JWT + 2FA), multi-tenancy `loja_id`, billing idempotente e livro imutável de comissões. Skills: `zuvvi-domain`, `zuvvi-mysql-flyway`, `api-patterns`, `clean-code`.
- **Banco de Dados (`database-architect`):** MySQL 8.4 (`zuvvi`), 57 tabelas, Flyway (`V1`, `V2` aplicados), `VARCHAR+CHECK`, `SPATIAL` e `FULLTEXT`. Skills: `zuvvi-mysql-flyway`, `database-design`, `zuvvi-domain`.
- **Frontend & SEO (`frontend-specialist`, `seo-specialist`):** Next.js (SSR/ISR), Tailwind CSS, `DESIGN.md`, WCAG 2.1 AA, telefone mascarado e Core Web Vitals. Skills: `design-spec`, `nextjs-react-expert`, `tailwind-patterns`, `seo-fundamentals`, `zuvvi-domain`.
- **Qualidade & Segurança (`test-engineer`, `qa-automation-engineer`, `security-auditor`, `penetration-tester`):** JUnit 5 + Testcontainers, Playwright, k6, isolamento entre tenants e LGPD.
