# P3-A — Analytics Foundations (plan)

**Created:** 2026-07-30
**Status:** DRAFT — awaiting Victor approval. No implementation until approved.
**Holes closed:** A–V from `docs/P3-A-HOLES.md`. Each fix references its hole letter inline (e.g. `closes H`).
**Baseline verified before planning:**

| Check | Result | Date |
|-------|--------|------|
| `npx tsc --noEmit` | passes | 2026-07-29 (prior session) |
| Recharts in `package.json` + `node_modules` | `recharts@^3.10.1` present, installed at v3.10.1 | 2026-07-30 |
| `npm run build` | passes — all 14 routes render | 2026-07-30 |
| `npm run lint` | **3 errors, 11 warnings** — all errors in non-P3-A files: `components/categories/category-form-sheet.tsx:77`, `components/categories/category-icon.tsx:39`, `components/theme-toggle.tsx:16` | 2026-07-30 |

---

## Scope (one paragraph)

P3-A delivers the **non-UI foundations** of analytics: server actions that compute analytics payloads, an analytics helpers module, TanStack Query keys + per-section hooks, and chart skeletons. The aggregate `getSpendingAnalytics` action is **removed** (closes A, P). Chart colors are tokenized (closes H, U). Skeletons adopt the budgets' `Bone` helper pattern (closes I, J). No `/analytics` page, no charts, no recurring, no settings work (those are P3-B onward).

**Critical correction up front:** the prior unapproved session already wrote all P3-A files on disk. This plan is an **audit + targeted edits**, not a from-scratch build. The implementer reads each existing file, applies the exact edits in §"Files to touch," and does **not** rewrite anything not listed there (closes V).

---

## Files to touch

| Path | Change | Closes |
|------|--------|-------|
| `package.json` | **No edit.** Recharts `^3.10.1` already in dependencies and installed. Just verify. | G |
| `lib/types/database.ts` | **No edit needed.** All analytics types (`CategoryBreakdown`, `CategoryMonthComparison`, `MonthComparison`, `DailyTrendPoint`, `MoneyLeak`, `SpendingAnalytics`) already exist at lines 198–249. Field name stays `percentOfTotal` meaning **ratio 0..1** (closes F). `SpendingAnalytics` type is removed from use because the aggregate action is removed — but **delete the type too** to prevent dangling refs (closes A). | A, F |
| `lib/query-keys.ts` | Add **5 per-section sub-keys** under `queryKeys.analytics`. Keep `spending(monthKey)` removed (aggregate gone). Exact shapes in §"Signatures pinned." | B |
| `lib/actions/analytics.ts` | **Delete `getSpendingAnalytics` (lines 382–418).** Keep the 5 per-section actions unchanged: `getMonthIncomeExpense`, `getCategoryBreakdown`, `getMonthComparison`, `getMoneyLeaks`, `getDailyTrend`. No math-edits — the audit (§"Edge cases enumerated") confirms current choices are correct (closes E, F, P, V). | A, E, P, V |
| `lib/analytics.ts` | **Edit `CHART_COLORS` to drop the 3 hardcoded hexes.** Use resolved-hex literals equal to the CSS var values (closes H). Document the rule citation from UIUX_BRIEF §9 (closes U). Keep `chartColorAt`, `breakdownToChartData`, `INSIGHT_TRANSACTION_THRESHOLD`. | H, U |
| `lib/hooks/use-analytics.ts` | **Replace the single aggregate hook** with **5 per-section hooks**, each following the `use-budgets.ts` pattern exactly (closes A, C, D, Q). Exact signatures in §"Signatures pinned." | A, C, D, Q |
| `components/analytics/skeletons.tsx` | Replace bare `<Skeleton>` usage with a local `Bone` helper mirroring `components/budgets/skeletons.tsx:6`. Add `aria-busy` + `aria-label` to each exported skeleton wrapper. Exact dimensions per chart listed in §"Skeleton dimensions." | I, J |
| `lib/hooks/index.ts` | Export the 5 new hooks if this file re-exports hook modules (verify; if it doesn't re-export hooks, no edit). | — |
| `PHASES.md` | Append P3-A row to the Phase 3 implementation log. Exact string in §"Doc updates." | M |
| `docs/PHASE-3-OVERVIEW.md` | Update P3-A row in chunks table: `pending` → `done` (local convenience only — parent doc §7 says PHASES.md is authoritative). | N |

**Out of scope (do not touch):** `app/(app)/analytics/page.tsx`, `app/api/rates/route.ts`, anything under `components/recurring/`, anything under `components/settings/`, `app/page.tsx`. Anything not in the table above stays exactly as-is — including the 3 pre-existing lint errors (closes V).

---

## Signatures pinned

### Query keys (`lib/query-keys.ts`) — closes B

Replace the existing `analytics` block (lines 53–57) with:

```ts
analytics: {
  all: () => [...queryKeys.all, 'analytics'] as const,
  incomeExpense: (monthKey: string) =>
    [...queryKeys.analytics.all(), 'incomeExpense', monthKey] as const,
  breakdown: (monthKey: string) =>
    [...queryKeys.analytics.all(), 'breakdown', monthKey] as const,
  comparison: (monthKey: string) =>
    [...queryKeys.analytics.all(), 'comparison', monthKey] as const,
  leaks: (monthKey: string) =>
    [...queryKeys.analytics.all(), 'leaks', monthKey] as const,
  trend: (monthKey: string) =>
    [...queryKeys.analytics.all(), 'trend', monthKey] as const,
},
```

**Shape rule:** every key is `['ledger', 'analytics', <sectionName>, <monthKey>]`. `<sectionName>` is a literal string identical to the action's section noun. `spending` is removed entirely (closes A). `monthKey` is always `YYYY-MM` (the convention used by `queryKeys.budgets.month` and `queryKeys.summary.month`).

### Hooks (`lib/hooks/use-analytics.ts`) — closes A, C, D, Q

Five hooks, each mapping **1:1** to a PAGE_SPECS §10 section. Pattern is copied verbatim from `lib/hooks/use-budgets.ts:27-37` (the `useBudgetsMonth` canonical form): `'use client'`, `keepPreviousData`, default param `currentMonthKey()`, `queryFn` unwraps `ActionResult` by throwing on `!result.ok`.

| Hook | Section (PAGE_SPECS §10) | Action | Query key |
|------|--------------------------|--------|-----------|
| `useMonthIncomeExpense` | INCOME VS EXPENSES | `getMonthIncomeExpense` | `analytics.incomeExpense` |
| `useCategoryBreakdown` | SPENDING BY CATEGORY + TOP SPENDING CATEGORIES (both consume the same data — breakdown `slice(0,5)` is the top-5 list, computed in the component, not a separate hook/action) | `getCategoryBreakdown` | `analytics.breakdown` |
| `useMonthComparison` | MONTH-OVER-MONTH | `getMonthComparison` | `analytics.comparison` |
| `useMoneyLeaks` | MONEY LEAKS | `getMoneyLeaks` | `analytics.leaks` |
| `useDailyTrend` | DAILY TREND | `getDailyTrend` | `analytics.trend` |

Exact file body to write (closes D — section→hook mapping is now bijective and explicit):

```ts
'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getCategoryBreakdown,
  getDailyTrend,
  getMoneyLeaks,
  getMonthComparison,
  getMonthIncomeExpense,
} from '@/lib/actions/analytics'
import { currentMonthKey } from '@/lib/dates'
import { queryKeys } from '@/lib/query-keys'

/** INCOME VS EXPENSES section. */
export function useMonthIncomeExpense(monthKey: string = currentMonthKey()) {
  return useQuery({
    queryKey: queryKeys.analytics.incomeExpense(monthKey),
    queryFn: async () => {
      const result = await getMonthIncomeExpense(monthKey)
      if (!result.ok) throw new Error(result.error)
      return result.data
    },
    placeholderData: keepPreviousData,
  })
}

/** SPENDING BY CATEGORY + TOP SPENDING CATEGORIES (top-5 = breakdown.slice(0,5) in component). */
export function useCategoryBreakdown(monthKey: string = currentMonthKey()) {
  return useQuery({
    queryKey: queryKeys.analytics.breakdown(monthKey),
    queryFn: async () => {
      const result = await getCategoryBreakdown(monthKey)
      if (!result.ok) throw new Error(result.error)
      return result.data
    },
    placeholderData: keepPreviousData,
  })
}

/** MONTH-OVER-MONTH. Returns null when not enough data — component hides section. */
export function useMonthComparison(monthKey: string = currentMonthKey()) {
  return useQuery({
    queryKey: queryKeys.analytics.comparison(monthKey),
    queryFn: async () => {
      const result = await getMonthComparison(monthKey)
      if (!result.ok) throw new Error(result.error)
      return result.data
    },
    placeholderData: keepPreviousData,
  })
}

/** MONEY LEAKS. Component hides section when no budgets set (leaks action returns []). */
export function useMoneyLeaks(monthKey: string = currentMonthKey()) {
  return useQuery({
    queryKey: queryKeys.analytics.leaks(monthKey),
    queryFn: async () => {
      const result = await getMoneyLeaks(monthKey)
      if (!result.ok) throw new Error(result.error)
      return result.data
    },
    placeholderData: keepPreviousData,
  })
}

/** DAILY TREND. Component hides section when month has no expense transactions. */
export function useDailyTrend(monthKey: string = currentMonthKey()) {
  return useQuery({
    queryKey: queryKeys.analytics.trend(monthKey),
    queryFn: async () => {
      const result = await getDailyTrend(monthKey)
      if (!result.ok) throw new Error(result.error)
      return result.data
    },
    placeholderData: keepPreviousData,
  })
}
```

**Options decided (closes C):**
- All 5 hooks default `monthKey: string = currentMonthKey()` — matches `useBudgetsMonth`.
- All 5 use `placeholderData: keepPreviousData` — matches `useBudgetsMonth`. Prevents flash on month switch.
- **No `enabled` gating.** PAGE_SPECS §10 states sections render with whatever data exists (empty `[]` / `null` is the empty state), not loading-disabled. Components handle null/empty; hooks always fetch. This is different from a hook that needs budgets to *fetch* — `getMoneyLeaks` returns `ok([])` when no budgets exist (existing behavior, confirmed in §"Edge cases enumerated"), so the hook returns `[]` and the component hides the section. No `enabled` flag.
- **No Suspense, no `staleTime`, no `refetchOnWindowFocus` override.** Inherit TanStack defaults — same as `useBudgetsMonth`.

### `lib/analytics.ts` edits — closes H, U

Replace lines 11–18 (the `CHART_COLORS` array) with:

```ts
/**
 * Ordered chart palette from UIUX_BRIEF §9 "Chart Colors (Ordered by Usage Frequency)".
 * UIUX_BRIEF §9 lines 662-667 define this exact order and name the three
 * tertiary+ colors as raw hex literals (`#A78BFA`, `#FB923C`, `#34D399`) —
 * no CSS var is defined for them, so hex is the documented form, not an
 * arbitrary override. The first three DO have CSS vars and resolve correctly
 * inside Recharts `<Cell fill>` / `<Bar fill>` when the value is the resolved
 * hex string (Recharts does not reliably resolve `var(--…)` strings inside SVG
 * fill attributes — pass the literal).
 *
 * Values mirror the dark-mode token definitions in `app/globals.css`:
 *   --color-azure  = #38BDF8
 *   --color-orange = #F97316
 *   --color-green  = #22C55E
 *
 * Light-mode chart colors are NOT tokenized in Phase 3 — Phase 4 owns the
 * light-mode value refinement pass (PHASES.md §Phase 4). When Phase 4 lands,
 * these literals should be replaced with a `useChartColors()` hook that reads
 * resolved CSS vars at runtime. Until then, dark values are the chart palette.
 */
export const CHART_COLORS = [
  '#38BDF8', // azure   (--color-azure,   UIUX_BRIEF §9 #1 — primary spend category)
  '#F97316', // orange  (--color-orange,  UIUX_BRIEF §9 #2 — secondary series)
  '#22C55E', // green   (--color-green,   UIUX_BRIEF §9 #3 — income series)
  '#A78BFA', // violet  (UIUX_BRIEF §9 #4 — tertiary category, hex per spec)
  '#FB923C', // orange-400 (UIUX_BRIEF §9 #5 — quaternary)
  '#34D399', // emerald-400 (UIUX_BRIEF §9 #6 — quinary)
] as const
```

**Rule cited (closes U):** UIUX_BRIEF.md §9 lines 662–667 explicitly list `#A78BFA`, `#FB923C`, `#34D399` as hex literals in the chart palette. This is the spec's own form, not a planner exception.

**Why resolved-hex not `var()` (closes H):** Recharts renders `<Cell fill="…">` and `<Bar fill="…">` into `<svg>` elements. `var(--color-azure)` inside an SVG `fill` attribute resolves inconsistently across browsers when the SVG is in a detached DOM context (ReCharts constructs cells in a wrapper). Passing the resolved hex value is the documented-safe path. The three hex literals per UIUX_BRIEF §9 have no CSS var defined for them anyway — tokenizing only the first 3 and leaving the last 3 as hex would be inconsistent.

**Light-mode note:** this is a Phase 3 dark-value palette. Phase 4 owns light-mode refinement. A TODO comment in the block above flags the Phase 4 cleanup item, so it isn't forgotten (also addresses hole H's "is this a Phase 4 cleanup item" sub-question).

### `components/analytics/skeletons.tsx` edits — closes I, J

Add a local `Bone` helper at the top (mirror `components/budgets/skeletons.tsx:6`):

```tsx
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

function Bone({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <Skeleton
      className={cn('bg-bg-subtle animate-pulse', className)}
      {...props}
    />
  )
}
```

Then **replace every `<Skeleton ` occurrence inside the 6 exported components with `<Bone `** and add `aria-busy` + `aria-label` to each outer wrapper `<div>` (mirror `BudgetSummarySkeleton` at `components/budgets/skeletons.tsx:15-32`). Keep all existing class lists, dimensions, and layout. The only token change is `Skeleton` → `Bone` so the `bg-bg-subtle animate-pulse` classes apply consistently.

**Why a local `Bone` and not a shared one (closes I sub-question):** the overview file list for P3-A is fixed and named. Extracting `Bone` to `components/ui/skeleton.tsx` would force edits to `components/budgets/skeletons.tsx` (to import the shared one) — that's out-of-scope scope creep against P3-A's surgical rule. The budgets' local `Bone` is **already duplicated** in `components/budgets/skeletons.tsx:6`; analytics duplicates it the same way. A shared extraction is a Phase 4 polish item — flagged here, not done.

### Skeleton dimensions (closes J) — exact, not "approximate"

Dimensions are pinned to mirror the real chart shapes the components will render in P3-B. Implementer does not invent:

| Skeleton export | Outer card | Inner chart placeholder | Mirrors (P3-B render) |
|-----------------|------------|-------------------------|------------------------|
| `IncomeExpenseSkeleton` | `rounded-xl border border-border bg-bg-surface p-4 shadow-card md:p-5` | 3 stat tiles in a `grid grid-cols-1 gap-4 sm:grid-cols-3`, each `h-24 rounded-lg` | Three large numbers (income/expense/balance) — no chart, just stat tiles |
| `CategoryBreakdownSkeleton` | same outer card | `h-48 w-full rounded-lg` bars block + 4 rows of `h-8 w-8 rounded-full` + `h-4 flex-1` + `h-4 w-20` | Horizontal bar chart (h-48 ≈ chart height) + 4-row breakdown table |
| `MonthComparisonSkeleton` | same outer card | `grid grid-cols-1 md:grid-cols-2 gap-4`, two `h-32 rounded-lg` tiles | Side-by-side totals + per-category table (two columns on desktop) |
| `TopCategoriesSkeleton` | same outer card | 5 rows of `h-6 w-6 rounded-full` + `h-4 flex-1` + `h-4 w-24` | Ranked list (no chart) — 5 rows |
| `MoneyLeaksSkeleton` | same outer card | 2 rows of `h-16 w-full rounded-lg` | Up to 2 leak cards (realistic case) |
| `DailyTrendSkeleton` | same outer card | `h-56 w-full rounded-lg` | Line chart, ~56 tall (matches `--duration-slow` chart render height in `lib/motion.ts` convention) |

**"Approximate" is now exact.** Implementer: keep the existing `h-*` values from the current file (they already match the table above — verify, do not change). The only edits are `Skeleton` → `Bone`, `aria-busy`, `aria-label` on each outer wrapper.

**`aria-label` strings (exact copy):**
- `AnalyticsPageSkeleton` wrapper: `aria-label="Loading analytics"`
- `IncomeExpenseSkeleton`: `aria-label="Loading income vs expenses"`
- `CategoryBreakdownSkeleton`: `aria-label="Loading spending breakdown"`
- `MonthComparisonSkeleton`: `aria-label="Loading month-over-month comparison"`
- `TopCategoriesSkeleton`: `aria-label="Loading top categories"`
- `MoneyLeaksSkeleton`: `aria-label="Loading money leaks"`
- `DailyTrendSkeleton`: `aria-label="Loading daily trend"`

`AnalyticsPageSkeleton` (the top-level wrapper at skeletons.tsx:3) is the only one that keeps a plain `<div>` with `space-y-6` and no `aria-busy` (it's a composition, not a region). It does get `aria-label="Loading analytics"` on its outer div per the row above.

---

## Edge cases enumerated — closes E

The audit confirms the **existing per-section actions** are correct. Implementer does **not** change math. The table below is a confirm-only checklist; if any row disagrees with the actual code, stop and flag — don't fix unilaterally (closes V).

| Action | Input state | Existing behavior (verify, don't change) | Why it's correct |
|--------|-------------|-------------------------------------------|--------------------|
| `getMonthIncomeExpense` | month with no transactions | `ok({ income: 0, expense: 0 })` | PAGE_SPECS §10 INCOME VS EXPENSES renders with zeros; no crash |
| `getCategoryBreakdown` | month with no expense tx | `ok([])` | Empty array → component shows "No expense transactions for [Month]" |
| `getCategoryBreakdown` | month with expenses but total is 0 (impossible — expenses are > 0) | n/a | — |
| `getCategoryBreakdown` | `percentOfTotal` field | ratio `0..1` (e.g. `0.25`), not percent `25`. Current code: `round2dp(item.amount / total)`. **Field name stays `percentOfTotal`** — see §F decision. | F |
| `getMonthComparison` | current & previous both 0 | `ok(null)` | PAGE_SPECS §10 says section hidden when <2 months data; `null` is the hide signal |
| `getMonthComparison` | previous=0, current>0 | `deltaPercent = 1` (lines 180–181). Means +100%. Component displays as "+100%" or "no prior month" — P3-B's decision. **P3-A confirms `1` is the intended source value.** | Infinity is worse than 1; 1 is a clean "doubled from zero" signal |
| `getMonthComparison` | previous>0, current=0 | `deltaPercent = -1` (current - previous = -previous; / previous = -1). Means -100%. | Correct |
| `getMonthComparison` | per-category current&previous both 0 | `continue` (not pushed to `perCategory`) | Avoids zero-row noise |
| `getMoneyLeaks` | no budgets at all for any of 3 months | `ok([])` — `budgetMap` empty, loop produces nothing. NOT a `fail`. | PAGE_SPECS §10: "Empty (no budgets set): section hidden." `[]` is the hide signal. Component hides. |
| `getMoneyLeaks` | budgets exist but no overspending | `ok([])` | "No consistent overspending detected" empty state |
| `getMoneyLeaks` | budget exists for category in month 1 & 3 but not month 2 | Only counts months 1 & 3 (loops `monthBudgets`, not all 3 months). A category overspending in months 1 & 3 → `monthsOverBudget === 2` → leak. | Correct — leaks are about budget-overrun months, not month-coverage |
| `getMoneyLeaks` | budget error from Supabase | `fail('Could not load budgets')` | Per-section independent failure (PAGE_SPECS §10 "load independently") |
| `getDailyTrend` | month with no expense tx | `ok(points)` where every point has `amount: 0` (all days filled, all zero) | Component hides section when all-zero (PAGE_SPECS §10). P3-A returns the full day array; P3-B's component decides hide. |
| `getDailyTrend` | dateTime math | Iterates with `new Date(from)` / `d.setDate(d.getDate()+1)` / `d.toISOString().slice(0,10)`. `from`/`to` are already `YYYY-MM-DD` strings from `monthStart`/`monthEnd` (lagos-aware per `lib/dates.ts`). No live TZ math — operations on resolved strings only. **No DST bug** because the slice trims to date. (closes S) | Existing code correct; documented here so implementer doesn't second-guess |

**F decision (closes E + F):** the field name `percentOfTotal` is misleading (it stores a ratio), but **renaming breaks the existing `getCategoryBreakdown` code and the `lib/analytics.ts` `breakdownToChartData` consumer** (line 30 reads `item.percentOfTotal`). Renaming is a refactor outside P3-A's surgical scope. Document the convention instead:

> **`percentOfTotal` is a ratio in `[0, 1]`.** Display percent = `ratio * 100`. The type comment in `lib/types/database.ts:202` should be updated to say so (one-line edit, in scope — see below).

One-line edit to `lib/types/database.ts` line 202 (`percentOfTotal: number`):
```ts
  /** Ratio of category total to month expense total. Range: 0..1 (not percent). Display: multiply by 100. */
  percentOfTotal: number
```
This is the only edit to that file apart from deleting `SpendingAnalytics` (line 239–249).

### `SpendingAnalytics` deletion (closes A)

Delete lines 238–249 of `lib/types/database.ts`:
```ts
/** Analytics: aggregated data payload for /analytics. */
export interface SpendingAnalytics {
  monthKey: string
  income: number
  expense: number
  balance: number
  categoryBreakdown: CategoryBreakdown[]
  topCategories: CategoryBreakdown[]
  monthComparison: MonthComparison | null
  moneyLeaks: MoneyLeak[]
  dailyTrend: DailyTrendPoint[]
}
```
After deletion, run `npx tsc --noEmit` — if any error points to a remaining `SpendingAnalytics` import, the offending file is using the aggregate and must be updated to call the 5 per-section hooks instead. **Expected:** no live consumers today (the only prior consumer was `use-analytics.ts`'s `useSpendingAnalytics`, which this plan rewrites). If a consumer exists, it's in P3-B's page (not yet built) or a stray import — flag, don't silently fix beyond removing the import.

---

## Tokens + copy pinned

**No new tokens.** All CSS variables used (`--color-azure`, `--color-orange`, `--color-green`, `--color-border`, `--color-bg-elevated`, `--color-bg-surface`, `--color-bg-subtle`) already exist in `app/globals.css`. No new motion tokens — P3-A has no animation.

**Class lists reused verbatim** (no invention):
- Outer skeleton card: `rounded-xl border border-border bg-bg-surface p-4 shadow-card md:p-5` (matches `components/budgets/skeletons.tsx:18` etc.)
- `Bone` helper: `bg-bg-subtle animate-pulse` (matches `components/budgets/skeletons.tsx:9`)
- All other classes inside skeleton components: keep exactly as currently written in `components/analytics/skeletons.tsx`.

**No user-facing copy in P3-A.** Skeletons have `aria-label`s only (pin in §"Skeleton dimensions"). No buttons, no headings, no toasts. The `formatNGN` tooltip wiring is P3-B (charts), not P3-A.

**One error string retained:** actions keep their existing `fail('Could not load …')` strings verbatim — implementer does not edit them (closes V).

---

## Out of scope

| Item | Owner |
|------|-------|
| `/analytics` page composition | P3-B |
| Recharts chart components (`components/analytics/*chart*.tsx`) | P3-B |
| Tooltip `formatNGN()` formatting | P3-B |
| Theme-aware runtime chart color resolution (light mode) | P3-B uses dark literals; Phase 4 tokenizes |
| Recurring foundations/types/actions | P3-C |
| Recurring UI | P3-D |
| Dashboard recurring due banner | P3-E |
| Currency widget + `/api/rates` | P3-F |
| Settings completion | P3-G |
| Landing page | P3-H |
| Deployment | P3-I |
| Extract `Bone` to `components/ui/skeleton.tsx` shared | Phase 4 polish |
| Light-mode chart color values | Phase 4 |
| Fix the 3 pre-existing lint errors (`category-form-sheet.tsx`, `category-icon.tsx`, `theme-toggle.tsx`) | Out of P3-A. Victor flagged in `NOTES.md:190`. Separate task. |
| Multi-select transaction filters | Backlog (NOTES.md) — not Phase 3 |
| `goal_contributions` itemized history table | Phase 5 |

---

## Verification — closes K, L, M, R

Run each in order. All must pass before claiming P3-A done.

### 1. `npx tsc --noEmit`
**Pass criterion:** exit 0, no output. If output appears, it must **only** reference `SpendingAnalytics` removal fall-out (per §"SpendingAnalytics deletion" — flag, don't fix beyond removing dead imports).

### 2. `npm run lint`
**Pass criterion:** the count of **errors** stays at exactly 3 and they remain in the same 3 non-P3-A files:
```
components/categories/category-form-sheet.tsx:77
components/categories/category-icon.tsx:39
components/theme-toggle.tsx:16
```
**Filter rule (closes K):** run `npm run lint 2>&1 | grep -E "^\s*[0-9]+:[0-9]+\s+error"`. P3-A passes if:
- the total is still 3, AND
- none of the 3 errors are in `lib/actions/analytics.ts`, `lib/analytics.ts`, `lib/hooks/use-analytics.ts`, `lib/types/database.ts`, `lib/query-keys.ts`, or `components/analytics/skeletons.tsx`.

**`npm run lint` does NOT exit 0** regardless of P3-A — that's the baseline. Do not gate on the exit code. Gate on the filtered count above.

New warnings introduced by P3-A edits (e.g. an unused import after deleting the aggregate) must be fixed before claiming done — warnings count too. Only the pre-existing 11 warnings + 3 errors are allowed to remain.

### 3. `npm run build`
**Pass criterion:** exit 0, all routes render (baseline confirmed 2026-07-30 — see top of file). If build breaks for a reason traceable to a P3-A edit, fix it. If build breaks for an unrelated reason (one of the 3 pre-existing lint errors graduating to a build error, e.g.), stop and flag — do not fix non-P3-A files (closes V).

### 4. "Low-class-model-safe" check (closes R)
Re-read this plan as if you have zero other context. Confirm:
- Every file path is absolute from repo root or a path already used in this repo (e.g. `lib/actions/analytics.ts`).
- Every function signature is shown in full TypeScript (not paraphrased) — the hooks block above is copy-pasteable.
- Every edit location is line-numbered or string-matched (e.g. "lines 11–18", "delete lines 382–418").
- Every ambiguous term is disambiguated (§T below, naming collisions).
- No "make it smooth" / "use good judgment" prose anywhere.

If any of those is untrue, the plan is not done — fix the plan, don't ship half-pinned.

### 5. No `git push`, no Vercel deploy (closes non-negotiable #10)
P3-A is local edits only. Commit pending Victor's explicit ask.

---

## Doc updates — closes M, N

### `PHASES.md` — append to Phase 3 implementation log

The Phase 3 implementation log section does not yet exist in `PHASES.md` (Phase 2's log is the last one, ending at line 217). Add a new section after the Phase 2 implementation log, **before** the `---` separator that precedes `## Phase 3 — Analytics` (or right after the Phase 3 gate block at line 286, implementer's choice — pick one, don't duplicate). Exact text:

```markdown
### Phase 3 implementation log
| Chunk | Completed | What landed |
|-------|-----------|-------------|
| P3-A  | 2026-07-30 HH:MM WAT | Audit + targeted edits to prior-session P3-A files: removed aggregate `getSpendingAnalytics` action + `SpendingAnalytics` type + `useSpendingAnalytics` hook (PAGE_SPECS §10 "load independently" requires per-section hooks); added 5 per-section TanStack query keys (`analytics.incomeExpense/breakdown/comparison/leaks/trend`) + 5 hooks (`useMonthIncomeExpense`, `useCategoryBreakdown`, `useMonthComparison`, `useMoneyLeaks`, `useDailyTrend`); tokenized `lib/analytics.ts` `CHART_COLORS` to match UIUX_BRIEF §9 (resolved-hex literals for Recharts SVG fill compatibility); analytics skeletons adopt budgets' `Bone` helper + `aria-busy`/`aria-label`. Recharts confirmed already installed at v3.10.1 (no `package.json` edit). Math/edge cases confirmed correct, not changed. Build + tsc pass; lint filtered clean (3 pre-existing errors outside P3-A scope). |
```

Implementer fills `HH:MM` from the actual completion timestamp.

### `docs/PHASE-3-OVERVIEW.md` — update status table (closes N, O)

In the chunks table at lines 192–203, change the P3-A row's Status from `pending` to `done`. Use the literal string `done` (no date, no checkmark). This is local convenience only per overview §7 — **PHASES.md is authoritative** and gets the timestamped row above.

**No other status updates.** The overview's own §7 + §8 already say the status column is local convenience — single-chunk `done` markers do not contradict anything (closes O).

---

## Disambiguation — closes T

Two files contain "analytics" in the path. **Always use the full path** in this plan:

| Short name | Full path | Purpose |
|------------|-----------|---------|
| `lib/actions/analytics.ts` | `/home/redmane/Documents/Port Sites/Category 5/Ledger/lib/actions/analytics.ts` | `'use server'` server actions — DB queries + math |
| `lib/analytics.ts` | `/home/redmane/Documents/Port Sites/Category 5/Ledger/lib/analytics.ts` | Client-safe display helpers — `CHART_COLORS`, `chartColorAt`, `breakdownToChartData`, `INSIGHT_TRANSACTION_THRESHOLD` |

Implementer: when the plan says "analytics actions," it means `lib/actions/analytics.ts`. When it says "analytics helpers," it means `lib/analytics.ts`. The two are never referred to as just "analytics ts."

---

## Final pre-implementation checklist (for Victor's review)

- [ ] `getSpendingAnalytics` removed from `lib/actions/analytics.ts`
- [ ] `SpendingAnalytics` interface removed from `lib/types/database.ts` (lines 238–249)
- [ ] `percentOfTotal` JSDoc updated to "ratio 0..1" (line 202)
- [ ] 5 new query keys in `lib/query-keys.ts` under `analytics.*` (replacing the `spending` key)
- [ ] 5 new hooks in `lib/hooks/use-analytics.ts` (replacing `useSpendingAnalytics`)
- [ ] `CHART_COLORS` in `lib/analytics.ts` uses resolved-hex literals with the UIUX_BRIEF §9 citation block
- [ ] `Bone` helper added to `components/analytics/skeletons.tsx`; all 6 skeleton components use `Bone`, add `aria-busy` + `aria-label`
- [ ] `npx tsc --noEmit` exit 0
- [ ] `npm run lint` filtered — 3 errors, none in P3-A files; no new warnings
- [ ] `npm run build` exit 0
- [ ] `PHASES.md` Phase 3 implementation log section + P3-A row appended
- [ ] `docs/PHASE-3-OVERVIEW.md` P3-A status: `done`
- [ ] No `git push`, no commit without Victor's explicit ask

---

## Hole coverage audit

| Hole | Closed by |
|------|-----------|
| A | `getSpendingAnalytics` + `SpendingAnalytics` + `useSpendingAnalytics` all removed; 5 per-section hooks replace them |
| B | Exact query-key shapes pinned (§"Query keys") |
| C | Hook options decided: default `monthKey`, `keepPreviousData`, no `enabled`, no Suspense/staleTime/refetch override (§"Hooks") |
| D | Bijective section→hook→action→query-key mapping table (§"Hooks") |
| E | Edge-case confirm table; existing math verified correct (§"Edge cases enumerated") |
| F | `percentOfTotal` stays as ratio; JSDoc documents the convention; rename out of scope |
| G | Recharts already installed v3.10.1; no `package.json` edit (baseline table) |
| H | `CHART_COLORS` rewritten to resolved-hex literals; Recharts SVG fill `var()` issue explained |
| I | Local `Bone` helper adopted; shared extraction deferred to Phase 4 |
| J | Skeleton dimensions table is exact, not "approximate" |
| K | Lint gate redefined on filtered count, not exit code |
| L | Build baseline confirmed passing 2026-07-30 |
| M | Exact PHASES.md log row text written |
| N | Overview status update pinned to literal `done`, no date |
| O | Overview §7/§8 contradiction resolved: status updates are local convenience, PHASES.md authoritative |
| P | Aggregate early-return bug eliminated by removing the aggregate |
| Q | Hook additions are in scope; plan overrides the overview's file list explicitly (§"Out of scope" + §"Files to touch") |
| R | Verification §4 is the low-class-model-safe check |
| S | Date math runs on resolved YYYY-MM-DD strings, no live TZ math (§"Edge cases enumerated" last row) |
| T | Full-path disambiguation table |
| U | UIUX_BRIEF §9 lines 662–667 cited verbatim in the `CHART_COLORS` JSDoc block |
| V | Existing code assumed correct; audit + targeted edits only; non-P3-A files untouched; "bug" = math disagreement with the §"Edge cases" table, not stylistic preference; `round2dp`/`parseFloat` money-in-memory pattern explicitly allowed |

22/22 holes closed.
