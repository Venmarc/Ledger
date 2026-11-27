# `docs/` — working plan overviews

**Not product documentation.** Product truth lives in the repo root (`PRD.md`, `PHASES.md`, `PAGE_SPECS.md`, etc.) and is mirrored in the vault when needed.

## Purpose

Local, **gitignored** workspace for agent/session **plan overviews** while a phase or large feature is in flight. Examples:

- `PHASE-2-OVERVIEW.md` — full Phase 2 review, file map, chunk order
- `PHASE-3-OVERVIEW.md` — full Phase 3 review + chunk map
- Future: other phase/feature overviews the same way

Agents **read** the relevant overview to plan the next chunk. Durable progress of what shipped goes in **`PHASES.md`** (with completion timestamps), not only here.

## Chunk plan files (mandatory)

**Every chunk planned must have a `P#-#` file in this directory** before implementation starts.

- File name matches the chunk label: `P3-A.md`, `P3-B.md`, … `P3-I.md`.
- The phase overview (`PHASE-3-OVERVIEW.md`, `PHASE-2-OVERVIEW.md`, etc.) is the umbrella: it lists the chunks, their scope, and their order. It does **not** hold the per-chunk plan.
- A chunk file is the contract. Once it is saved and approved, an implementer session executes from it. No implementation of a chunk whose plan file is missing.
- Sidecar review files are allowed: `P3-A-HOLES.md`, `P3-A-REVIEW.md`, etc. Delete them with the rest of this folder at phase close.

### What a chunk plan file must contain

1. **Scope** — what this chunk delivers, in one paragraph.
2. **Files to touch** — exact paths, with one line each on the change.
3. **Signatures pinned** — every new function/hook/type exported from this chunk has its full TS signature written out, not paraphrased.
4. **Edge cases enumerated** — every input state the code must handle (empty, zero, null previous month, no budgets, etc.) with the **expected return value** next to it.
5. **Tokens + copy pinned** — exact CSS variable names, exact user-facing strings, exact class lists for new components. No "make it smooth."
6. **Out of scope** — explicit list of what this chunk does **not** do, pointing at the future chunk that owns it.
7. **Verification** — exact commands + the pass criterion for each. If a command currently exits non-zero for unrelated reasons, state the filter (e.g. "P3-A files must add no new errors; pre-existing errors in `category-form-sheet.tsx` etc. are out of scope").
8. **Doc updates** — exact rows to append to `PHASES.md` (with the "What landed" string written out, not `…`) and any status-table updates.

### Quality bar for chunk plans

> The plan must be detailed enough that a low-class model can implement it with **zero conception space** — no hole to fill with its own taste. Weak models fill implicit gaps with their own logic, and that is where bugs live.

Before saving any chunk plan, run the **review-as-implementer** prompt against the draft (see `NOTES.md` 29/07 entry):

> Re-read the plan you just wrote as if you are the implementer, not the planner. List every place where you had to make an assumption, every edge case not explicitly covered, every ambiguous term, and every decision you'd have to guess at if you had zero other context. Don't fix anything yet — just list the holes.

Save the holes to a sidecar (`P#-#-HOLES.md`), then rewrite the plan to close every listed hole. Each fix references its hole letter (e.g. `closes H`) so coverage is auditable. Only then is the plan file ready to save and submit for approval.

## Lifecycle

- Create overview(s) at phase/feature start.
- For each chunk: draft plan → run review-as-implementer → close holes → save `P#-#.md` → user approval → implement.
- Delete or empty this folder (overview, chunk plan files, sidecar holes/review files) when that work is **done** and logged in `PHASES.md`.
- Never commit this folder — it is listed in `.gitignore`.

## Do not put here

- Specs that should survive forever (those belong in root product docs)
- Secrets, env dumps, or personal data
