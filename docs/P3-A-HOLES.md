# P3-A — Ambiguity Review (holes list)

**Created:** 2026-07-29
**Reviewer:** OpenCode (GLM-5.2), reviewing its own draft P3-A-I plan
**Method:** Re-read the drafted plan as a cold implementer with zero other context; list every assumption, edge case, ambiguous term, and guessed decision. **No fixes applied** — this file is the gap inventory. The revised `P3-A.md` closes every hole listed here.
**Prompt used:**

> Re-read the plan you just wrote as if you are the implementer, not the planner. List every place where you had to make an assumption, every edge case not explicitly covered, every ambiguous term, and every decision you'd have to guess at it you had zero other context. Don't fix anything yet — just list the holes.

The drafted plan being reviewed (paraphrased) proposed: verify existing P3-A files from the prior session; add per-section query sub-keys and hooks; verify math/edge cases; enforce design tokens; run tsc/lint/build; log to PHASES.md.

---

## A. Plural vs singular "hooks" — direction unclear

Plan says "Add matching hooks" → implies multiple, but never says whether the aggregate `useSpendingAnalytics` stays or is removed. Implementer must guess.
- Does the aggregate hook get deleted? Kept alongside? Made internal?
- P3-A's parent overview lists `use-analytics.ts` as a single expected file — does adding hooks break the file inventory?

## B. Per-section query key names unspecified

Plan says "Add sub-keys under `queryKeys.analytics` for `summary`, `breakdown`, `comparison`, `leaks`, `trend`" — that's the list. But:
- Exact key string shape (`['analytics', 'breakdown', monthKey]` vs `['analytics', 'spending', 'breakdown', monthKey]`) not pinned.
- Whether to keep the existing `analytics.spending(monthKey)` unchanged is not said.
- Naming collision risk: action is `getCategoryBreakdown`, hook could be `useCategoryBreakdown` or `useSpendingBreakdown` — never decided.

## C. Hook signatures and options unspecified

For each new hook:
- Default `monthKey` parameter? `use-budgets.ts` defaults to `currentMonthKey()` — is that the required pattern for every new one?
- `placeholderData: keepPreviousData` on all? On none?
- `enabled` gating? (e.g. `useMoneyLeaks` needs budgets to exist).
- Suspense? Stale time? `refetchOnWindowFocus`?

Each is an assumption an implementer fills differently.

## D. Component-side binding not defined

Plan does not say which hook maps to which PAGE_SPECS §10 section. Implementer must map 6 sections → 6 hooks without explicit pairing: Spending by category, Income vs expenses, MoM, Top 5, Money leaks, Daily trend.

Specifically: "Income vs expenses" → `getMonthIncomeExpense`? "Top 5" → `getCategoryBreakdown` slice? Not stated.

## E. Math / edge case audit is a hand-wave

Plan says "Verify analytics actions math + edge cases" and lists examples — but never specifies expected behavior:
- Return `null`? `[]`? `ok({ income: 0, expense: 0 })`?
- Whether current code's choices are already correct (just confirm) or whether fixes are expected.
- MoM when previous month is 0 but current is not: current code returns `deltaPercent = 1`. Is `1` (100%) the intended display value?
- `getMoneyLeaks` when any of the 3 months has no budget for a category: current code counts only months that *do* have a budget. Correct?

## F. `percentOfTotal` units ambiguity

Plan flags "ratio vs percent semantics" — but doesn't decide. Type says `percentOfTotal: number`, database/action stores ratio (0.25). Implementer must choose:
- Rename type field to `ratioOfTotal` (breaks existing code)
- Multiply by 100 at source (changes existing code)
- Leave as-is and document that "percent" means 0..1

Each is a guess.

## G. Recharts dependency import usage not stated

Plan lists "Recharts installed" but P3-A does not import Recharts anywhere (no chart components yet — P3-B). So nothing in P3-A consumes it. Is that:
- Expected (just install for P3-B)? — likely, but unstated.
- Should P3-A add a thin Recharts theme wrapper file (`lib/analytics-charts.ts`) pre-wired to CSS vars? Plan silent.

## H. Chart color tokenization decision left open

Plan says "verify chart colors follow UIUX_BRIEF §9" and calls the hardcoded hexes a "documented exception" — three related ambiguities:
- First 3 colors currently use `var(--color-azure)` / `var(--color-orange)` / `var(--color-green)` — but Recharts `<Cell fill>` resolving a `var()` inside an SVG `fill` attribute works inconsistently (SVG `fill` from CSS var works in modern browsers but Recharts `<Bar fill="var(...)">` historically returned `invalid color`). Implementer must decide CSS vars vs resolved hex without guidance.
- The three hardcoded hexes — are they an acceptable permanent exception, or a Phase 4 cleanup item to be logged?
- Whether the existing `var(--color-orange)` value should be `--color-orange` (round) or a chart-specific chart-orange token — never asked.

## I. Skeleton token verification is fuzzy

Plan says "skeletons use `bg-bg-subtle`" — but current `components/analytics/skeletons.tsx` uses the shadcn `<Skeleton>` directly; sibling `components/budgets/skeletons.tsx` wraps it in a `Bone` helper with explicit `bg-bg-subtle animate-pulse` classes. Inconsistency exists today. Plan does not decide:
- Should analytics skeletons adopt the budgets' `Bone` helper pattern?
- Should they keep bare `<Skeleton>` (current state)?
- Should the `Bone` helper be extracted to shared `components/ui/skeleton.tsx`? — silent.

## J. "Verify skeletons match real chart dimensions" has no dimensions given

Plan lists this task. Real dimensions for each chart are specified in P3-B (which doesn't exist), and PAGE_SPECS §10 says charts render responsive widths. For P3-A "approximate" is subjective. Implementer has nothing concrete to verify against.

## K. Verification gate ambiguous given pre-existing errors

Plan says "`npm run lint` — P3-A files must add no new errors/warnings." But `npm run lint` currently exits non-zero (3 errors in pre-existing files). Verification as written:
- "P3-A files lint clean" requires filtering output by path — exact filter not specified.
- Does gate "pass" mean `npm run lint` exit 0? It will not today regardless of P3-A. Implementer deciding gate semantics = guess.

## L. `npm run build` expected to pass — but never confirmed by planner

Previous session never ran `npm run build` (only `tsc`). Plan lists it as verification but does not state the known-build-good baseline. If build fails for unrelated reasons, implementer must guess whether to fix or flag.

## M. PHASES.md log entry text not pinned

PHASE-3-OVERVIEW shows the template row `| P3-A | 2026-07-29 HH:MM WAT | … |`. Plan says "append P3-A row" — but exact "What landed" string is unspecified. Implementer drafts prose independently.

## N. Status table update format not pinned

PHASE-3-OVERVIEW has a status table with `pending` markers. Plan says "Mark P3-A done in PHASE-3-OVERVIEW.md" — but:
- Replace `pending` with `done`? With a date? With a check?
- Does the overview file get deleted at end of Phase 3 (overview line 7) — should single-chunk status even be tracked there, or only in PHASES.md? Plan contradicts parent overview.

## O. Conflict with parent overview

PHASE-3-OVERVIEW §7 says *authoritative completion is PHASES.md with timestamps* and §8 says overview status row is "local convenience only." Plan's "Update PHASE-3-OVERVIEW.md status table" duplicates the log — parent doc explicitly de-prioritizes this. Implementer must resolve.

## P. No statement on whether the existing `getSpendingAnalytics` aggregate has a bug

`getSpendingAnalytics` early-returns on the *first* sub-action failure; `getMoneyLeaks` returning `fail('Could not load budgets')` blocks the whole analytics payload. PAGE_SPECS §10 wants independent failure. The aggregate design contradicts the per-section design the plan adds — but the plan never says "remove or refactor the aggregate," leaving the implementer to pick.

## Q. "Add per-section hooks" scope ambiguity

PHASE-3-OVERVIEW P3-A file list is fixed and named; adding 5 new hooks/sub-keys expands that contract. Is this:
- In scope (plan overrides overview)?
- Out of scope and should defer to P3-B?
Plan doesn't acknowledge the tension or state a precedence rule.

## R. No acceptance test for "solid, no misconception" criterion

User's stated success criterion is *so good that a low class model can implement it with no hole to fill.* Plan has a verification checklist (tsc/lint/build) but nothing that proves a weak model could follow it — e.g. exact function signatures, exact file snippets to write, exact copy strings. Implementer struggles most on unwritten prose; plan has prose, not code blocks.

## S. Datetime / timezone assumptions not surfaced

Actions call `monthStart`/`monthEnd` which are Lagos-aware per `lib/dates.ts`. But Recharts axis formatting (P3-B concern) is later — P3-A's `getDailyTrend` iterates with `new Date(from)` and `d.getDate()` for labels. In Lagos TZ this is correct only because the action receives already-resolved strings, but the implementer doesn't know that without re-reading `lib/dates.ts`. Plan does not state "all date math happens on resolved YYYY-MM-DD strings, no live Date math."

## T. Name collision: `lib/analytics.ts` vs `lib/actions/analytics.ts`

Two files named `analytics`. Plan refers to them ambiguously ("analytics ts"). Weak implementer likely imports from the wrong one. Plan never disambiguates.

## U. The "design-token exception" doesn't name the rule that allows it

Plan calls the three chart hexes a "documented exception" but the actual permission comes from UIUX_BRIEF §9 text ("4. `#A78BFA` (violet — tertiary category)…"). Plan doesn't cite the doc line or quote the rule. Implementer with low context can't tell if the exception is real or planner overreach.

## V. Existing code assumed correct; no "do not touch" statement

Existing P3-A files were written without an approved plan. Plan says "verify (read-only unless a bug is found)" — but doesn't say what counts as "bug" vs. "stylistic preference." Mismatch between existing `round2dp`/`parseFloat` money-in-number pattern and TRD's "no float" rule is exactly the kind of judgment call a weak implementer will second-guess and "fix" wrong. Plan should pin: "Parse string→number for in-memory math is allowed; only DB columns must stay numeric."

---

## How this file is used

- The revised `docs/P3-A.md` must close every hole A–V explicitly.
- Each fix in `P3-A.md` should reference the hole letter (e.g. "closes H") so coverage is auditable.
- This file stays in `docs/` until P3-A ships, then is deleted with the rest of the working folder at Phase 3 close (per `docs/README.md` lifecycle).
