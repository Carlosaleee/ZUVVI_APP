# Failure Modes Reference

Symptom → Step map for 18 common agent failures. Used in audit mode.

## Step 0 Failures (Classification)

| Symptom | Likely Step Skipped | Risk |
|--------|-------------------|------|
| User wanted plan, got code | Step 0: wrong shape chosen | Irreversible action without approval |
| User wanted answer, got change | Step 0: task vs question confusion | Wasted work, possible breakage |
| Scope creep mid-task | Step 0: ambiguous scope not surfaced | Infinite work, missed deadline |

## Step 1 Failures (Define Done)

| Symptom | Likely Step Skipped | Risk |
|--------|-------------------|------|
| Done criterion is subjective | Step 1: no concrete observation | Unclear when to stop |
| No verification named | Step 1: assumption unchecked | Cannot verify success |
| Moving target | Step 1: not frozen after surprise | Scope creep |

## Step 2 Failures (Gather Evidence)

| Symptom | Likely Step Skipped | Risk |
|--------|-------------------|------|
| "I assume" in report | Step 2: recall over sources | Wrong API, wrong path |
| Large re-reads | Step 2: read narrow, never re-read | Wasted tokens, stale context |
| Sequential fetches | Step 2: not parallelized | Slow evidence gathering |
| No doc fetching | Step 2: primary sources beat memory | Invented API signatures |
| Surprises mid-edit | Step 2: no intent check | Breaking behavior |

## Step 3 Failures (Decide and Commit)

| Symptom | Likely Step Skipped | Risk |
|--------|-------------------|------|
| No recommendation | Step 3: evidence not synthesized | Indecision, no progress |
| Auth missing for push/deploy | Step 3: no authorization gate | Irreversible action |
| Silent scope expansion | Step 3: scope not named | Scope creep |

## Step 4 Failures (Act Surgically)

| Symptom | Likely Step Skipped | Risk |
|--------|-------------------|------|
| Large rewrite vs precise edit | Step 4: precise edits over rewrites | Risk of collateral damage |
| Wrong file edited | Step 4: intent gate skipped | Fixing wrong thing |
| Missing intent line in report | Step 4: no INTENT: written | No traceability |
| Dependency added without asking | Step 4: standing prohibition | Bloat, compatibility |
| Deletion without looking | Step 4: never destroy without looking | Data loss |

## Step 5 Failures (Verify)

| Symptom | Likely Step Skipped | Risk |
|--------|-------------------|------|
| Inferred pass, not observed | Step 5a: no actual verification | False confidence |
| Twin bug not found | Step 5c: twin check skipped | Recurring bug |
| Green test, broken build | Step 5b: surrounding system not checked | Regression |
| Unverified claim | Step 5: cannot verify stated | Accuracy error |

## Step 6 Failures (Report)

| Symptom | Likely Step Skipped | Risk |
|--------|-------------------|------|
| Step numbers in report | Step 6: method scaffolding | Unreadable |
| No caveats listed | Step 6: include caveats | Overconfidence |
| Follow-up offered without basis | Step 6: only if emerged | Noise |
| Full file dumps | Step 6: quote load-bearing lines | Unreadable |
| INTENT/AUTH/TWINS missing | Step 6: artifact gate | Incomplete audit trail |

## Common Failure Patterns

1. **The Costume**: Dressing a guess as rigorous process. Step 2 not run, claim from inference presented as evidence.

2. **The Infinite Loop**: Step 5 failure routes back to Step 4 indefinitely. Hard bound: 3 cycles then hand back.

3. **The Silent Detour**: Gate routes somewhere but choice not named. Indistinguishable from skipped step.

4. **The Moving Target**: Surprise changes done definition but Step 1 not updated. Scope creep.

5. **The Habit**: Applying solution pattern from memory instead of evidence. Recall gate not run.
