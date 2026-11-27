# Ledger Phase 2 — Overview (working plan)

**Created:** 2026-07-21  
**Status:** Phase 1 gate passed. Phase 2 not started.  
**Codebase:** Port Sites `Category 5/Ledger` (this folder’s parent)  
**Product origin:** root `PHASES.md`, `PAGE_SPECS.md`, `SCHEMA.md`, `AGENTS.md`  
**This file:** gitignored working memory under `docs/` — delete when Phase 2 is complete. Durable chunk log → `PHASES.md`.

---

## Operating loop

1. Read this overview + root `AGENTS.md` + `PHASES.md`.
2. Propose **one** next incomplete chunk (files + verification).
3. Victor approves.
4. Implement surgically.
5. Plain-English summary of what landed.
6. Append chunk + **completion timestamp** to `PHASES.md` Phase 2 implementation log.
7. Repeat until all chunks done → Victor runs gate checklist (agents never self-close the gate).

**Context ~100k:** summarize before more work.

**Out of scope for Phase 2:** multi-select transaction filters (NOTES backlog), analytics/charts, currency widget, recurring, PWA, itemized `goal_contributions`, dashboard Key Insight (PAGE_SPECS has it; PHASES does not list it — skip unless Victor adds it).

---

## Goal (PHASES.md)

Raw spending becomes actionable: monthly category **budgets** that track real expenses, and **savings goals** with progress. Dashboard shows budget health + goals preview with real data.

### Gate (Victor only)

- Set budgets (Transport + one other); log 3 transport txs → bar updates; overspend → red + over amount.
- Past month read-only (no add/edit).
- Create goal; log 2 contributions; ring updates.
- Dashboard budget cards + goals preview real; numbers match manual math.
- `npx tsc --noEmit`; zero console errors.

---

## Spec sources

| Doc | Use |
|-----|-----|
| `AGENTS.md` | Non-negotiables, verify commands |
| `PHASES.md` §Phase 2 | Deliverables + gate + implementation log |
| `SCHEMA.md` | `budgets`, `savings_goals` |
| `PAGE_SPECS.md` PAGE 7–9 + dashboard Budget Health / Goals Preview | Layout, states, sheets |
| `APP_FLOW.md` FLOW 3–4 | Journeys |
| `UIUX_BRIEF.md` §6.6–6.7 | Progress bar/ring **colors** (azure/amber/red). **Motion numbers in §7 are stale** — prefer `globals.css` tokens (see UI polish floor below). |
| `TRD.md` | Mutations, no magic numbers, server actions |
| `NOTES.md` | Append v1 contribution-history decision |
| `app/globals.css` + `lib/motion.ts` | **Authoritative motion/depth tokens** (Kevin UI Polish baked in Phase 0–1) |

### Vault (reference only — product origin is Port Sites)

- Hub `01-Projects/Ledger/Ledger.md` — Phase 2 next; lessons (auth, SnapSlider, keepPreviousData, AlertDialog z-[130], confirm hoist).
- `ANTI_PATTERNS.md` — JWT try/catch, maybeSingle, no middleware.ts, orange CTA token, overlay z-index, confirm not inside unmounting menus.
- Skills: Dashboard-As-Overview, Theme-Aware skeletons, Smart-Form-Controls (disable save when unchanged), Discrete-State (reuse MonthSelector), Nested-Route-Active-State (`/goals/[id]` keeps Goals nav active).
- **UI polish system (processed from clipping 2026-07-17):**  
  - Immutable source: `Clippings/Rules on UI Polish.md` (Kevin / @kvnkld, 10 rules)  
  - Distilled skill: `03-Resources/Skills/UI-Polish-Ten-Rules.md`  
  - Anti-slop: `AI-UI-Antipatterns-Watchlist.md` (Polish tells section)  
  - Agent skills cluster (feel-router / emil / apple / MOTION-STANDARDS) — overlap with Rules 1,3,7–9; Ledger already ported the house set into CSS.

---

## UI polish floor (Phase 2 build — not Phase 4)

**Thesis:** Phase 4 is still the polish/PWA pass. Building Phase 2 **without** the existing house rules creates avoidable rework. Reuse tokens and utilities already in the repo; do **not** invent new curves, shadows, or entrance recipes per component.

### Audit vs the 10 rules (as of 2026-07-21)

| Rule | Kevin idea | In Ledger already? | Notes |
|------|------------|--------------------|--------|
| **1 Easing** | Custom house curves; ban browser `ease` | **Yes (tokens)** | `globals.css`: `--ease-smooth/out/spring/in-out-soft` + `lib/motion.ts` `EASE`. Comment: “Rules on UI Polish §1–2”. **Gaps:** some older bits use `transition-all duration-150`, `active:scale-95`, raw `ease` (FAB, theme-toggle, top-bar, logo). Prefer tokens on new code. |
| **2 Tokens first** | Colors, radius, duration, shadow before components | **Yes** | Theme colors + radius + motion + shadows in `:root` / `[data-theme]`. UIUX_BRIEF §7 still lists Material-like easings — **stale**; code is Kevin-aligned. |
| **3 Drag physics** | Momentum, friction, soft edges | **Yes where it matters** | `components/ui/snap-slider.tsx` — velocity, coast, soft bounds, reduced-motion hard snap. Reuse MonthSelector/SnapSlider; don’t reimplement. |
| **4 Snap points** | Two-zone magnetic + label pulse | **Yes (SnapSlider)** | pull-in/release zones + `snap-label-pulse` / `--ease-spring`. |
| **5 Entrances** | Fade + 6px rise + 2px blur clear | **Yes (utility)** | `.entrance-blur-in`, `.entrance-stagger` in `globals.css`. Used on list empties, month summary, filter sections. **Phase 2:** use on new empty/error shells **once** per view — not every card (anti-stagger-spam). |
| **6 Layered shadows** | Hairline + contact + ambient | **Yes (utilities)** | `--shadow-card` / `--shadow-elevated` + `.shadow-card` / `.shadow-elevated`. **Gaps:** flat `shadow-sm`/`shadow-lg`/`shadow-2xl` still on some chrome (sidebar chip, menus). New cards → `shadow-card`; sheets already lean elevated. |
| **7 Press / tactile** | `scale(0.98)` on press | **Partial** | `.pressable` + `--press-scale: 0.98` used widely on filters/primary buttons/rows. FAB / some icon buttons still `scale-95` / `0.92`. **New Phase 2 controls:** add `pressable` (or token press). |
| **8 Height reveal** | `grid-template-rows` 0fr→1fr | **Yes (utility)** | `.reveal-grid` used in filter sheet custom date. Use for completed-goals expand / any Phase 2 collapse — **no** `max-height: 9999px`. |
| **9 Reduced motion + perf** | Honor `prefers-reduced-motion`; light props on lists | **Yes (partial)** | Globals kill entrance/press/reveal anim under reduced motion; SnapSlider respects `prefersReducedMotion()`. Long lists: avoid staggering every row (list already limits entrance to first few groups). Progress bar width anim is fine; don’t animate heavy shadows on every budget card constantly. |
| **10 States as discovery** | idle/hover/press/loading/empty/error + mid-build micro-states | **Product + TRD** | Loading/empty/error already required. Phase 2 must ship those for budgets/goals. **Phase 4-ish discoveries** (digit roll, shimmer labels) stay out of Phase 2 unless trivial. |

### Build floor for Phase 2 agents (mandatory on new UI)

1. **Tokens only** for motion/depth: `var(--ease-smooth)`, `var(--duration-*)`, `shadow-card` / `shadow-elevated`, `pressable`, `entrance-blur-in` (sparingly), `reveal-grid` for expands.
2. **Reuse** SnapSlider / MonthSelector; no new drag physics.
3. **Progress bar/ring:** UIUX colors (azure → amber ≥75% → red ≥100%); duration `--duration-slow` / ring ~600ms via tokens; `prefers-reduced-motion` → jump to final width/stroke (no long anim).
4. **States:** loading skeletons (theme tokens), empty with CTA, error + retry — list them in the chunk plan before coding.
5. **Do not** treat Phase 2 as a full Kevin audit pass on old screens (FAB ease, logo `ease`, etc.) — log gaps for Phase 4 if found; only fix if you touch that file anyway.
6. **Do not** paste blur entrances on every budget card or spam springs on utility toggles (`AI-UI-Antipatterns-Watchlist`).

### What this changes about planning (and what it doesn’t)

| Changes | Does not change |
|---------|-----------------|
| Chunk plans should name utilities (`pressable`, `shadow-card`, token durations) not “make it smooth” | Phase 2 feature scope (budgets, goals, dashboard v2) |
| P2-A ProgressBar/Ring should use house easings + reduced-motion | Phase 4 still owns light-mode refinement pass, Lighthouse, full polish sweep |
| Overview + agents should read UI-Polish skill + globals, not only UIUX §7 | No new product docs required in vault for this; `docs/` overview is enough until Phase 2 ends |

**Planning miss (this session):** First Phase 2 plan cited Dashboard / Theme / Smart-Form / Discrete-State / Nested-Route skills and ANTI_PATTERNS, but **did not** load `UI-Polish-Ten-Rules` or the clipping. The **codebase already implements most of the article** (likely July polish pass); the gap was agent awareness, not a missing foundation.

---

## Current codebase

### Reuse

Shell, FAB, Quick Add, transactions, categories, dashboard v1, `MonthSelector`, `formatNGN`, `ActionResult`, `getAuthedContext`, query keys, BottomSheet / ConfirmDialog / AlertDialog stack.

### Stubs / missing

- `app/(app)/budgets/page.tsx`, `goals/page.tsx` — placeholders only
- No `/goals/[id]`
- No budget/goal types, actions, hooks, validations
- Transaction mutations invalidate `transactions` + `summary` only — not budgets
- Dashboard aside still “Coming in Phase 2”

### Schema notes (do not invent tables)

```sql
-- budgets: unique (user_id, category_id, month); month = first day of month
-- amount numeric(15,2); period locked 'monthly'; is_active boolean
-- actuals NOT stored — sum expense txs for category in month at query time

-- savings_goals: title, target_amount, current_amount, target_date?, is_active
-- no is_completed column; no goal_contributions table in v1
```

| Topic | Code decision |
|-------|----------------|
| Goal completed | `current_amount >= target_amount` and/or `is_active = false` (archive) |
| Mark complete | Show when `current >= target`; archive via `is_active = false` |
| Contributions | Increment `current_amount` only; detail shows **total** line, not itemized list → NOTES |
| Budget delete | Hard-delete budget row; does not touch transactions |
| Budget `period` | Always `'monthly'` |

---

## Files map

### Touch existing

| Path | Change |
|------|--------|
| `lib/types/database.ts` | Budget, BudgetWithActual, SavingsGoal, … |
| `lib/query-keys.ts` | budgets.*, goals.* |
| `lib/hooks/index.ts` | exports |
| `lib/hooks/use-transactions.ts` | invalidate budgets on tx mutations |
| `app/(app)/budgets/page.tsx` | full page |
| `app/(app)/goals/page.tsx` | list |
| `app/(app)/dashboard/page.tsx` | Budget Health + Goals Preview |
| `PHASES.md`, `NOTES.md` | chunk log + contribution note |
| Vault hub / session log | session end only |

### New

| Path | Role |
|------|------|
| `lib/validations/budget.ts` | Zod |
| `lib/validations/goal.ts` | Zod |
| `lib/actions/budgets.ts` | list+actuals, CRUD |
| `lib/actions/goals.ts` | list, get, create, update, contribute, archive, delete |
| `lib/hooks/use-budgets.ts` | queries + mutations |
| `lib/hooks/use-goals.ts` | queries + mutations |
| `lib/budget.ts` or `lib/progress.ts` | thresholds, fill color, percent |
| `components/shared/progress-bar.tsx` | azure / amber / red |
| `components/shared/progress-ring.tsx` | SVG ring |
| `components/budgets/*` | cards, summary, sheets, skeletons |
| `components/goals/*` | cards, sheets, skeletons |
| `app/(app)/goals/[id]/page.tsx` | detail |

---

## Chunks (implement order)

| Chunk | Scope | Status |
|-------|--------|--------|
| **P2-A** | Foundations: types, Zod, query keys, progress helpers, ProgressBar, ProgressRing | done |
| **P2-B** | Budgets data: actions + hooks (actuals query-time, CRUD, unique-friendly errors) | done |
| **P2-C** | Budgets UI: `/budgets` full page, summary, cards, sheets, past month read-only | done |
| **P2-D** | Goals data: actions + hooks (contribute, archive, delete) | done |
| **P2-E** | Goals UI: `/goals` + `/goals/[id]` | done |
| **P2-F** | Dashboard v2 + tx→budget invalidation + goals nav on detail | done |
| **P2-G** | Responsive 375px fixes, category icon migration, verification | done |

Mark rows **done** here only as a local convenience; **authoritative** completion is `PHASES.md` with timestamps.

---

## Non-negotiables (short)

1. Money via `formatNGN` + `tabular-nums`; DB `numeric(15,2)`; `user_id` text; RLS `auth.jwt() ->> 'sub'`.
2. Progress bar: azure 0–74%, amber 75–99%, red 100%+ (`BUDGET_WARNING_THRESHOLD = 0.75`). Always show spent/limit text.
3. Goal rings: azure <100%, green ≥100%; ~600ms stroke; bars ~400ms.
4. Tokens only — no hardcoded hex in components; skeletons theme-aware.
5. Past months: no add/edit/delete. Future months disabled.
6. FAB transaction mutations invalidate budget queries.
7. Confirms above sheets (`AlertDialog` z-[130]); do not nest confirm inside menus that unmount on outside click.
8. Orange CTAs: `text-orange-btn-text`. Mobile-first 375px.
9. No `git push` without explicit Victor approval.
10. Surgical scope — no Phase 3.
11. **UI polish floor** (above): house tokens + utilities on new UI; no full Phase 4 polish pass mid-feature.

---

## Verify per chunk

- `npx tsc --noEmit`
- UI chunks: 375px no horizontal scroll; both themes if colors touched
- New interactive bits: `pressable` or equivalent token press; transitions use `--ease-smooth` (not bare `ease`)
- After P2-C / P2-F: mental check FAB → budget card refresh
- Before gate: `npm run lint`, `npm run build`

---

## PHASES.md log template

```markdown
### Phase 2 implementation log
| Chunk | Completed | What landed |
|-------|-----------|-------------|
| P2-A  | 2026-07-21 HH:MM WAT | … |
```

---

## First code chunk when approved: P2-A

**Scope only:** types, validations, query keys, `BUDGET_WARNING_THRESHOLD` + fill helpers, `ProgressBar`, `ProgressRing`. No pages, no server actions for budgets/goals yet.

**Files (expected):**  
`lib/types/database.ts`, `lib/validations/budget.ts`, `lib/validations/goal.ts`, `lib/query-keys.ts`, `lib/progress.ts` (or similar), `components/shared/progress-bar.tsx`, `components/shared/progress-ring.tsx`.

**Polish floor for P2-A:** bar/ring width/stroke transitions use `var(--duration-slow)` / ring duration + `var(--ease-smooth)`; honor `prefers-reduced-motion` (instant final value); colors from tokens (`azure` / `amber` / `red` / `border` track) — no hardcoded hex.

Stop after P2-A for summary + `PHASES.md` log + next chunk approval.
