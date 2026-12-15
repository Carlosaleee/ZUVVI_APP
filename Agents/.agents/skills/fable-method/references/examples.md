# Fable Method — Worked Examples

> `references/examples.md` — exemplos completos para cada forma de ask (Question / Task / Plan-first). Carregado on-demand pelo SKILL.md:18.

---

## 1) Question / Assessment — "Por que o dashboard está lento?"

**Step 0 — Classify:** Question. Deliverable = findings + recomendação. Change nothing.

**Step 1 — Define done:** Every claim citable (`file:line` ou output). Verificação = profile/network evidence + código lido.

**Step 2 — Gather (paralelo):**
- `Read src/hooks/useForecastBoard.ts` + `Read src/lib/api.ts`
- `Bash npm run build --dry` / `Read performance trace`
- Surpresa potencial: spec diz cache esperado, código não tem.

**Step 3 — Decide:** One recommendation = debounce 300ms + query caching. Alternativa descartada: virtualizar lista (não é bottleneck).

**Step 6 — Report (sem edits):**
> "O dashboard refetcha todos os widgets a cada keystroke (`useForecastBoard.ts:41`, sem debounce/cache). Correção seria debounce 300ms + cache de query. Quer que eu aplique?"

---

## 2) Task — "Corrija o teste de data que falha"

**Step 0:** Task. Deliverable = change verified.

**Step 1 — Done:** `pnpm --filter backend test` + `pnpm --filter frontend test` verdes, incluindo o teste citado.

**Step 2 — Gather (batch único):**
- `Read __tests__/formatDate.test.ts`
- `Read src/utils/formatDate.ts`
- `Bash pnpm test 2>&1 | tail -40` (output real)

Surpresa registrada: teste está correto, função descarta timezone offset.

**Step 3 — Commit:** Escopo = `src/utils/formatDate.ts:12` apenas. Uma linha.

**Step 4 — Act:**
```
INTENT: code does formatDate drops TZ; check expects TZ preserved; spec (README: dates are TZ-aware) says TZ preserved
```
Edit único, match exato.

**Step 5 — Verify:**
- (a) `pnpm test` verde — 42 tests pass (observado, não inferido)
- (b) `pnpm build` verde — sem regressão
- (c) `TWINS: searched formatDate - found 0 other sites: none`

**Step 6 — Report:**
> "O teste estava certo; `formatDate` descartava offset. Corrigido em 1 linha, 42 tests pass."
> `INTENT: ...` + `TWINS: ...`

---

## 3) Plan-first — "Build e-commerce site"

**Step 0:** Plan-first — ambiguous scope + irreversível (decisões arquiteturais).

**Step 1 — Done:** Plano aprovável com verificação por step (lint, build, testes por fase).

**Step 2 — Gather:** `Glob **/*`, `Read DESIGN.md`, `Read pnpm-workspace.yaml`, `Read apps/backend/src/app.module.ts`. NÃO editar.

**Step 3 — Decide:** Entrega = `docs/plans/ecommerce-plan.md` com 3 alternativas:
- Alternativa A — Next.js + NestJS (recomendada, já no stack) — porquê venceu: reuse
- Alternativa B — T3 stack — perdeu: migração stack
- Alternativa C — Shopify headless — perdeu: vendor lock

**Stop + wait.** Nenhum arquivo tocado além do plano.

---

## 4) Mixed — "Por que falha e pode corrigir?"

**Step 0:** Tie-break rule 2 — é Task cujo report final também responde a Question.

**Fluxo:** Steps 1-5 como Task + Step 6 com seção Findings antes de Outcome. Não cobrar duas vezes.

---

## 5) Triviality Gate — pass

Pedido: corrigir typo em comentário, 1 arquivo, 2 linhas.
→ Gate = trivial TRUE → edit direto + `Read` span + report 1-2 sentenças. Sem loop.

## 6) Triviality Gate — fail

Pedido: "trocar cor primária", 1 arquivo mas muda comportamento visual → Gate = FALSE (new behavior) → loop completo.

## 7) Fit Gate — routing

| Local da resposta | Rota | Report |
|---|---|---|
| Spec/file/docs acessível | run the loop | normal |
| Técnica desconhecida | research → loop | "pesquisei X antes" |
| Só inferência | honest hand-back | "low-confidence, sem fonte" |
| Procedimento recorrente | build reusable skill | cria skill |

> Silent detour = falha. Sempre nomear a rota no report.

## 8) Surprise handling (Step 2 rule 7)

Durante Step 2 descobre que `INMET_API` exige token mas `.env.example` marca opcional e código não falha graceful.
→ Atualiza Step 1 (done inclui degraded mode), registra surpresa no report, continua. Se muda ask, volta ao Step 0.

## 9) Authorization Gate (Step 3)

User disse "faça push quando pronto" mas docs dizem "deploy after push".
→ `AUTH: user said "faça push quando pronto"` — só então `git push`. Sem AUTH, reporta `PENDING: push - awaiting your authorization`.

## 10) Artifact Gate (Step 6 final sweep)

Antes de enviar, varrer:
- mudou comportamento e sem `INTENT:` → adicionar
- ação outward e sem `AUTH:` → adicionar
- fix de defect e sem `TWINS:` → adicionar
- follow-up prescrito não tomado e sem `PENDING:` → adicionar

Gate só dispara se algo devido está faltando.
