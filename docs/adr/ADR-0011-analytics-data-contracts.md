# ADR-0011: Analytics data-fetching and section-visibility contracts

- **Status:** Accepted
- **Recorded:** 2026-11-21 (comment audit)
- **Source:** migrated from inline code comments — components/analytics/analytics-view.tsx:21, components/analytics/analytics-view.tsx:22, components/analytics/analytics-view.tsx:23, components/analytics/money-leaks-section.tsx:33, components/analytics/money-leaks-section.tsx:34, components/analytics/money-leaks-section.tsx:35, components/analytics/money-leaks-section.tsx:49, components/analytics/money-leaks-section.tsx:50, components/analytics/month-comparison-section.tsx:39, components/analytics/month-comparison-section.tsx:40, components/analytics/month-comparison-section.tsx:41, components/analytics/top-categories-section.tsx:17, components/analytics/top-categories-section.tsx:18, components/analytics/top-categories-section.tsx:19, lib/actions/analytics.ts:48, lib/actions/analytics.ts:177, lib/actions/analytics.ts:236-240, lib/actions/analytics.ts:345, lib/query-keys.ts:33, lib/hooks/use-analytics.ts:27, lib/hooks/use-analytics.ts:40, lib/hooks/use-analytics.ts:53, lib/hooks/use-analytics.ts:66, lib/hooks/use-transactions.ts:62, lib/hooks/use-transactions.ts:63, lib/hooks/use-transactions.ts:76, lib/hooks/use-transactions.ts:102
- **Lint:** inline rationale comments are banned by `ledger/no-comments` (ratchet); this ADR is the durable record.

## Context

The decision below was previously documented as inline comments at the listed locations. They were removed during the 2026-11-21 comment audit; the full verbatim text is preserved here.

**`components/analytics/analytics-view.tsx:21`**

> // incomeExpense stays undefined while loading or on error — the banner

**`components/analytics/analytics-view.tsx:22`**

> // simply doesn't render in either case (IncomeExpenseSection shows its own

**`components/analytics/analytics-view.tsx:23`**

> // skeleton/error card independently).

**`components/analytics/money-leaks-section.tsx:33`**

> // keepPreviousData can hold last month's MoneyLeak[] while this month's

**`components/analytics/money-leaks-section.tsx:34`**

> // (possibly null — no budgets) result is in flight. Without this guard the

**`components/analytics/money-leaks-section.tsx:35`**

> // section briefly shows stale leak cards before snapping to hidden.

**`components/analytics/money-leaks-section.tsx:49`**

> // null (no active budgets) or undefined (query hasn't resolved yet) → hidden.

**`components/analytics/money-leaks-section.tsx:50`**

> // Empty array is truthy and falls through to the "no leaks" empty state below.

**`components/analytics/month-comparison-section.tsx:39`**

> // keepPreviousData can hold last month's non-null comparison while this

**`components/analytics/month-comparison-section.tsx:40`**

> // month's (possibly null) result is in flight — treat that as loading so

**`components/analytics/month-comparison-section.tsx:41`**

> // the section doesn't flash stale content before hiding/updating.

**`components/analytics/top-categories-section.tsx:17`**

> // Same query key as CategoryBreakdownSection — TanStack Query dedupes to a

**`components/analytics/top-categories-section.tsx:18`**

> // single network request. Do not lift this into props; both sections read

**`components/analytics/top-categories-section.tsx:19`**

> // independently on purpose (PAGE_SPECS §10 "sections load independently").

**`lib/actions/analytics.ts:48`**

> /** Income / expense totals for a month. `count` drives the analytics insight banner. */

**`lib/actions/analytics.ts:177`**

> // Empty previous month means not enough data for a meaningful comparison

**`lib/actions/analytics.ts:236-240`**

> /**
>  * Categories that exceeded budget in 2+ of the last 3 months.
>  * Returns `null` when the user has no active budgets at all — the section
>  * hides in that case. Returns `[]` when budgets exist but nothing leaks.
>  */

**`lib/actions/analytics.ts:345`**

> /** Daily expense totals for the selected month (all days included). */

**`lib/query-keys.ts:33`**

> /** monthKey = YYYY-MM (same convention as summary.month) */

**`lib/hooks/use-analytics.ts:27`**

> /** SPENDING BY CATEGORY + TOP SPENDING CATEGORIES (top-5 = breakdown.slice(0,5) in component). */

**`lib/hooks/use-analytics.ts:40`**

> /** MONTH-OVER-MONTH. Returns null when not enough data — component hides section. */

**`lib/hooks/use-analytics.ts:53`**

> /** MONEY LEAKS. Component hides section when `data === null` (no active budgets). */

**`lib/hooks/use-analytics.ts:66`**

> /** DAILY TREND. Component hides section when month has no expense transactions. */

**`lib/hooks/use-transactions.ts:62`**

> // Keep showing previous results while a new filter/search hits the server

**`lib/hooks/use-transactions.ts:63`**

> // (avoids empty flash + feels less “slow” for already-visible rows).

**`lib/hooks/use-transactions.ts:76`**

> // Avoid full skeleton flash on remount / focus refetch

**`lib/hooks/use-transactions.ts:102`**

> // Keep previous month totals visible while the next month loads

## Decision

All analytics hooks use keepPreviousData guards so placeholder (last month's) data never flashes stale content; loading is isLoading || (isPlaceholderData && isFetching). Section visibility contracts: money leaks hide on null (no active budgets) or undefined (unresolved) but show on [] (empty state); month comparison hides on null (not enough data — the action returns null when both month totals are 0); daily trend hides when the month has no expense transactions; the insight banner stays hidden while incomeExpense is undefined (loading or error). Top-categories reuses CategoryBreakdownSection's query key on purpose (TanStack dedupes to one request; PAGE_SPECS §10 sections load independently) — do not lift it into props. monthKey convention is YYYY-MM everywhere. getMonthIncomeExpense's count drives the insight banner.

## Consequences

Every new analytics section follows the same guard + null-hides-section pattern. Do not dedupe by prop-lifting the breakdown query. Keep the zero-total null contract in getMonthComparison. Keep the daily-trend all-days fill.
