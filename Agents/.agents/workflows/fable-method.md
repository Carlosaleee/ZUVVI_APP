---
command: /fable-method
description: Execute the Fable structured loop on a task
usage: /fable-method <task> | /fable-method plan <task> | /fable-method audit | /fable-method report
---

# /fable-method Workflow

## Modes

- `/fable-method <task>` → Full loop (Steps 0-6)
- `/fable-method plan <task>` → Steps 0-3 only (classify, define, gather, plan)
- `/fable-method audit` → Grade current work against the loop
- `/fable-method report` → Rewrite pending report per Step 6

## Execution

1. Load `.agents/skills/fable-method/SKILL.md`
2. Apply triviality gate → fit gate → Step 0 classification
3. Execute appropriate mode
4. Report outcome
