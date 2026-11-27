# P3-B — Analytics UI (plan)

**Created:** 2026-07-30
**Status:** DRAFT — awaiting Victor approval. No implementation until approved.
**Scope:** Build the `/analytics` page and all PAGE_SPECS §10 sections on top of the P3-A foundations.
**Baseline verified before planning:**

| Check | Result | Date |
|-------|--------|------|
| `npx tsc --noEmit` | passes | 2026-07-30 |
| `npm run build` | passes — all routes render | 2026-07-30 |
| `npm run lint` | **3 errors** — all in non-analytics files: `category-form-sheet.tsx:77`, `category-icon.tsx:39`, `theme-toggle.tsx:16` | 2026-07-30 |
| P3-A files on disk | `lib/actions/analytics.ts`, `lib/hooks/use-analytics.ts`, `lib/analytics.ts`, `lib/types/database.ts`, `lib/query-keys.ts`, `components/analytics/skeletons.tsx` all present and audited | 2026-07-30 |

---

## Scope (one paragraph)

P3-B ships the complete `/analytics` page per PAGE_SPECS §10 and APP_FLOW.md FLOW 5. It composes the five P3-A server actions/hooks into six independent sections: Spending by Category, Income vs Expenses, Month-over-Month, Top 5 Categories, Money Leaks, and Daily Trend. It adds two small, backwards-compatible extensions to P3-A actions (`getMonthIncomeExpense` returns a transaction count; `getMoneyLeaks` returns `null` when the user has no budgets). It creates no new server state beyond what P3-A already defined. No recurring, settings, landing-page, or deployment work.

---

## Files to touch

| Path | Change |
|------|--------|
| `lib/actions/analytics.ts` | Extend `getMonthIncomeExpense` return to `{ income, expense, count }`. Change `getMoneyLeaks` to return `MoneyLeak[] | null` (`null` = no budgets set → section hidden). |
| `lib/hooks/use-analytics.ts` | Update `useMonthIncomeExpense` and `useMoneyLeaks` return types to match action changes. No other edits. |
| `lib/types/database.ts` | **No type rename.** Add `count` field documentation comment if the implementer prefers a named return type (optional — inline object is fine). |
| `app/(app)/analytics/page.tsx` | Replace placeholder with `AnalyticsView`. |
| `PHASES.md` | Append P3-B row to Phase 3 implementation log. |
| `docs/PHASE-3-OVERVIEW.md` | Update P3-B row status: `pending` → `done`. |

## Files to create

| Path | Role |
|------|------|
| `components/analytics/analytics-view.tsx` | Page orchestrator: header + month selector, insight banner, desktop grid, error boundary wrapper, wires all sections. |
| `components/analytics/section-shell.tsx` | Reusable card wrapper for every analytics section (heading, border, shadow, padding). |
| `components/analytics/empty-state.tsx` | Shared centered empty-state layout (icon + heading + optional description). |
| `components/analytics/error-state.tsx` | Shared per-section error card with Retry button. |
| `components/analytics/chart-tooltip.tsx` | Shared Recharts tooltip wrapper using `formatNGN()` and token colors. |
| `components/analytics/income-expense-section.tsx` | Two large numbers + net balance. |
| `components/analytics/category-breakdown-section.tsx` | Horizontal bar chart + breakdown table. |
| `components/analytics/month-comparison-section.tsx` | This/last month totals + per-category delta table. |
| `components/analytics/top-categories-section.tsx` | Ranked top-5 list. |
| `components/analytics/money-leaks-section.tsx` | Leak cards or empty/green state; hidden when no budgets. |
| `components/analytics/daily-trend-section.tsx` | Line/area chart of daily spending. |

---

## Signatures pinned

### P3-A action extensions

#### 1. `getMonthIncomeExpense` in `lib/actions/analytics.ts`

Current return: `ok({ income: round2dp(income), expense: round2dp(expense) })`.

Change to:

```ts
return ok({
  income: round2dp(income),
  expense: round2dp(expense),
  count: data?.length ?? 0,
})
```

Also change the function signature line:

```ts
export async function getMonthIncomeExpense(
  monthKey: string
): Promise<ActionResult<{ income: number; expense: number; count: number }>> {
```

**Why:** PAGE_SPECS §10 requires the insight banner when fewer than 5 transactions exist in the selected month. The action already fetches every transaction row for the month, so `data.length` is free.

#### 2. `getMoneyLeaks` in `lib/actions/analytics.ts`

Current signature:

```ts
export async function getMoneyLeaks(
  monthKey: string
): Promise<ActionResult<MoneyLeak[]>> {
```

Change to:

```ts
export async function getMoneyLeaks(
  monthKey: string
): Promise<ActionResult<MoneyLeak[] | null>> {
```

After loading `budgetRows`, if `budgetRows?.length === 0`, return `ok(null)` immediately:

```ts
if (!budgetRows || budgetRows.length === 0) {
  return ok(null)
}
```

**Why:** PAGE_SPECS §10 says the Money Leaks section must be hidden when the user has no budgets. `null` is the hide signal; `[]` means budgets exist but no leaks were detected.

#### 3. `useMonthIncomeExpense` in `lib/hooks/use-analytics.ts`

No code change other than the inferred return type. The hook body stays identical; TypeScript picks up the new `{ income, expense, count }` shape from the action.

#### 4. `useMoneyLeaks` in `lib/hooks/use-analytics.ts`

No code change other than the inferred return type. The hook returns `MoneyLeak[] | null`.

---

### Page layout (`components/analytics/analytics-view.tsx`)

`AnalyticsView` is a client component (`'use client'`) that holds the `monthKey` state and renders the page grid.

Mobile order (source order) must match PAGE_SPECS §10:

1. Page header + month selector
2. Insight banner (conditional)
3. Spending by Category
4. Income vs Expenses
5. Month-over-Month
6. Top 5 Categories
7. Money Leaks
8. Daily Trend

Desktop layout: `grid grid-cols-1 lg:grid-cols-2` on the sections container.

- Header + month selector: `lg:col-span-2`
- Insight banner: `lg:col-span-2`
- Spending by Category: `lg:col-span-1`
- Income vs Expenses: `lg:col-span-1`
- Month-over-Month: `lg:col-span-2` (text-heavy per PAGE_SPECS)
- Top 5 Categories: `lg:col-span-2` (text-heavy per PAGE_SPECS)
- Money Leaks: `lg:col-span-2` (text-heavy per PAGE_SPECS)
- Daily Trend: `lg:col-span-2` (chart needs width)

Gap: `gap-4 md:gap-6`. Page outer wrapper: `space-y-6 md:space-y-8`.

**Skeleton/SectionShell rule:** each section component returns its P3-A skeleton directly when its hook is loading (the skeleton already has card styling). When loaded, it returns `SectionShell` wrapping the content. When errored, it returns `ErrorState` directly. `AnalyticsView` does not wrap sections further.

Full `AnalyticsView`:

```tsx
'use client'

import * as React from 'react'
import { MonthSelector } from '@/components/dashboard/month-selector'
import { CategoryBreakdownSection } from '@/components/analytics/category-breakdown-section'
import { IncomeExpenseSection } from '@/components/analytics/income-expense-section'
import { MonthComparisonSection } from '@/components/analytics/month-comparison-section'
import { TopCategoriesSection } from '@/components/analytics/top-categories-section'
import { MoneyLeaksSection } from '@/components/analytics/money-leaks-section'
import { DailyTrendSection } from '@/components/analytics/daily-trend-section'
import { useMonthIncomeExpense } from '@/lib/hooks'
import { currentMonthKey } from '@/lib/dates'
import { INSIGHT_TRANSACTION_THRESHOLD } from '@/lib/analytics'
import { Info } from 'lucide-react'

export function AnalyticsView() {
  const [monthKey, setMonthKey] = React.useState(currentMonthKey)
  const { data: incomeExpense } = useMonthIncomeExpense(monthKey)

  const showInsightBanner =
    incomeExpense !== undefined &&
    incomeExpense.count < INSIGHT_TRANSACTION_THRESHOLD

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
        <header className="flex flex-col items-start gap-3 lg:col-span-2 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
          <div className="min-w-0 w-full lg:flex-1">
            <h1 className="font-display text-2xl font-bold text-text-primary md:text-3xl">
              Analytics
            </h1>
            <p className="mt-0.5 text-sm text-text-secondary">
              Charts and spending insights for your Naira.
            </p>
          </div>
          <MonthSelector
            monthKey={monthKey}
            onChange={setMonthKey}
            className="shrink-0 self-start"
          />
        </header>

        {showInsightBanner ? (
          <div className="flex items-start gap-3 rounded-xl border border-border bg-bg-surface p-4 shadow-card lg:col-span-2">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-azure" aria-hidden />
            <p className="text-sm text-text-secondary">
              Add more transactions to unlock full insights.
            </p>
          </div>
        ) : null}

        <div className="lg:col-span-1">
          <CategoryBreakdownSection monthKey={monthKey} />
        </div>
        <div className="lg:col-span-1">
          <IncomeExpenseSection monthKey={monthKey} />
        </div>
        <div className="lg:col-span-2">
          <MonthComparisonSection monthKey={monthKey} />
        </div>
        <div className="lg:col-span-2">
          <TopCategoriesSection monthKey={monthKey} />
        </div>
        <div className="lg:col-span-2">
          <MoneyLeaksSection monthKey={monthKey} />
        </div>
        <div className="lg:col-span-2">
          <DailyTrendSection monthKey={monthKey} />
        </div>
      </div>
    </div>
  )
}
```

**Grid-item wrappers:** each section is wrapped in a `<div className="lg:col-span-*">` so the section component itself does not need to know the grid span. The section returns either a `SectionShell`, a skeleton, or an `ErrorState`; the wrapper div applies desktop spanning.

**Why `incomeExpense !== undefined` for the banner:** while loading, `data` is `undefined`; don't show the banner until the count is known.

### Shared primitives

#### `components/analytics/section-shell.tsx`

```tsx
'use client'

import { cn } from '@/lib/utils'

type SectionShellProps = {
  title: string
  children: React.ReactNode
  className?: string
  ariaLabel?: string
}

export function SectionShell({
  title,
  children,
  className,
  ariaLabel,
}: SectionShellProps) {
  return (
    <section
      className={cn(
        'rounded-xl border border-border bg-bg-surface p-4 shadow-card md:p-5',
        className
      )}
      aria-label={ariaLabel ?? title}
    >
      <h2 className="font-display text-lg font-semibold text-text-primary">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}
```

#### `components/analytics/empty-state.tsx`

```tsx
'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description?: string
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-8 text-center',
        className
      )}
    >
      <Icon className="h-12 w-12 text-text-tertiary" aria-hidden />
      <p className="mt-3 text-sm font-medium text-text-secondary">{title}</p>
      {description ? (
        <p className="mt-1 text-xs text-text-tertiary">{description}</p>
      ) : null}
    </div>
  )
}
```

#### `components/analytics/error-state.tsx`

```tsx
'use client'

import { AlertCircle } from 'lucide-react'

type ErrorStateProps = {
  message: string
  onRetry: () => void
  className?: string
}

export function ErrorState({ message, onRetry, className }: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-red/40 bg-red-muted px-4 py-6 text-center',
        className
      )}
    >
      <AlertCircle className="h-8 w-8 text-red" aria-hidden />
      <p className="mt-2 text-sm text-red">{message}</p>
      <button
        type="button"
        onClick={() => void onRetry()}
        className="mt-3 min-h-11 text-sm font-semibold text-azure cursor-pointer"
      >
        Retry
      </button>
    </div>
  )
}
```

**Usage rule:** every section component returns its own `ErrorState` when `isError` is true. The `message` is `error instanceof Error ? error.message : 'Could not load …'`. Each section uses its own failure message (e.g. `'Could not load category breakdown'`). The `onRetry` calls `refetch()` from the hook result.

#### `components/analytics/chart-tooltip.tsx`

```tsx
'use client'

import { formatNGN } from '@/lib/utils'

type ChartTooltipProps = {
  active?: boolean
  payload?: Array<{ value: number; name?: string; payload?: { name?: string } }>
  label?: string
}

export function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-md border border-border-strong bg-bg-elevated px-3 py-2 shadow-elevated">
      {label ? (
        <p className="text-xs font-medium text-text-secondary">{label}</p>
      ) : null}
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-semibold text-text-primary">
          {entry.name ?? entry.payload?.name ?? ''}:{' '}
          <span className="tabular-nums">{formatNGN(entry.value)}</span>
        </p>
      ))}
    </div>
  )
}
```

---

### Recharts imports pinned

All chart components import from `recharts` exactly as follows:

```tsx
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts'
```

A component that only uses the bar chart needs `ResponsiveContainer`, `BarChart`, `Bar`, `XAxis`, `YAxis`, `Tooltip`, `Cell`. A component that only uses the area chart needs `ResponsiveContainer`, `AreaChart`, `Area`, `XAxis`, `YAxis`, `Tooltip`, `CartesianGrid`. It is acceptable for every chart file to import the full list above; tree-shaking handles the rest.

---

### Per-section specs

#### Loading/skeleton/error convention

Every section component follows this exact shape:

```tsx
'use client'

import { useXxx } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { XxxSkeleton } from '@/components/analytics/skeletons'

export function XxxSection({ monthKey }: { monthKey: string }) {
  const { data, isLoading, isError, error, refetch } = useXxx(monthKey)

  if (isLoading) return <XxxSkeleton />
  if (isError) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : 'Could not load …'}
        onRetry={refetch}
      />
    )
  }

  return (
    <SectionShell title="…">
      {/* content */}
    </SectionShell>
  )
}
```

When the section must hide for empty data (e.g. Month Comparison null, Top 5 empty), it returns `null` **after** the loading/error checks.

---

#### 1. Income vs Expenses (`components/analytics/income-expense-section.tsx`)

Hook: `useMonthIncomeExpense(monthKey)`.
Skeleton: `IncomeExpenseSkeleton`.

Imports:
```tsx
import { useMonthIncomeExpense } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { IncomeExpenseSkeleton } from '@/components/analytics/skeletons'
import { formatNGN, cn } from '@/lib/utils'
```

Layout:

```tsx
<div className="grid grid-cols-2 gap-4">
  <Metric label="Income" value={income} valueClassName="text-green" />
  <Metric label="Expenses" value={expense} valueClassName="text-red" />
</div>
<div className="mt-4 border-t border-border pt-4">
  <Metric
    label="Net"
    value={balance}
    valueClassName={balance >= 0 ? 'text-green' : 'text-red'}
  />
</div>
```

`Metric` helper:

```tsx
function Metric({
  label,
  value,
  valueClassName,
}: {
  label: string
  value: number
  valueClassName?: string
}) {
  return (
    <div>
      <p className="text-xs font-medium text-text-tertiary">{label}</p>
      <p
        className={cn(
          'mt-1 font-display text-2xl font-bold tabular-nums md:text-3xl',
          valueClassName
        )}
      >
        {formatNGN(value)}
      </p>
    </div>
  )
}
```

Empty state: never hide. If `income === 0 && expense === 0`, render `formatNGN(0)` for all three metrics.

Error state: per-section retry.

#### 2. Spending by Category (`components/analytics/category-breakdown-section.tsx`)

Hook: `useCategoryBreakdown(monthKey)`.
Skeleton: `CategoryBreakdownSkeleton`.

Imports:
```tsx
import { useCategoryBreakdown } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { EmptyState } from '@/components/analytics/empty-state'
import { CategoryBreakdownSkeleton } from '@/components/analytics/skeletons'
import { ChartTooltip } from '@/components/analytics/chart-tooltip'
import { CategoryIcon } from '@/components/categories/category-icon'
import { breakdownToChartData } from '@/lib/analytics'
import { formatNGN, cn } from '@/lib/utils'
import { formatMonthLabel } from '@/lib/dates'
import { PieChart } from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts'
```

Chart data: `breakdownToChartData(items)` from `lib/analytics.ts`.

Chart config:

```tsx
<ResponsiveContainer width="100%" height={200}>
  <BarChart
    data={chartData}
    layout="vertical"
    margin={{ top: 0, right: 24, left: 8, bottom: 0 }}
  >
    <XAxis
      type="number"
      hide
    />
    <YAxis
      dataKey="name"
      type="category"
      width={100}
      tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
      axisLine={false}
      tickLine={false}
      interval={0}
    />
    <Tooltip content={<ChartTooltip />} />
    <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
      {chartData.map((entry, index) => (
        <Cell key={`cell-${index}`} fill={entry.color} />
      ))}
    </Bar>
  </BarChart>
</ResponsiveContainer>
```

**Chart behavior pinned:**
- Layout vertical (bars go left-to-right).
- Y-axis category labels truncated by the fixed `width={100}`; no rotation.
- Bar radius: right-side only (`[0, 4, 4, 0]`).
- No grid lines (horizontal bar chart).
- Chart renders **all** categories returned by the action; the Y-axis auto-sizes within the 200px height. If more than 8 categories, bars compress.

Breakdown table below chart:

```tsx
<div className="mt-4 space-y-2">
  {items.map((item, index) => (
    <div key={item.category.id} className="flex items-center gap-3">
      <CategoryIcon iconName={item.category.icon} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-text-primary">
          {item.category.name}
        </p>
      </div>
      <p className="text-sm font-semibold tabular-nums text-text-primary">
        {formatNGN(item.amount)}
      </p>
      <p className="w-12 text-right text-xs tabular-nums text-text-secondary">
        {Math.round(item.percentOfTotal * 100)}%
      </p>
    </div>
  ))}
</div>
```

Empty state (items.length === 0):

```tsx
<EmptyState
  icon={PieChart}
  title={`No expense transactions for ${formatMonthLabel(monthKey)}.`}
/>
```

#### 3. Month-over-Month (`components/analytics/month-comparison-section.tsx`)

Hook: `useMonthComparison(monthKey)`.
Skeleton: `MonthComparisonSkeleton`.

Imports:
```tsx
import { useMonthComparison } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { MonthComparisonSkeleton } from '@/components/analytics/skeletons'
import { CategoryIcon } from '@/components/categories/category-icon'
import { formatNGN, cn } from '@/lib/utils'
import { formatMonthLabel } from '@/lib/dates'
```

If `comparison === null`, return `null` (section hidden).

Totals row:

```tsx
<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
  <TotalCard
    label={`${formatMonthLabel(comparison.currentMonthKey)} expenses`}
    amount={comparison.currentTotal}
  />
  <TotalCard
    label={`${formatMonthLabel(comparison.previousMonthKey)} expenses`}
    amount={comparison.previousTotal}
  />
</div>
```

`TotalCard` helper:

```tsx
function TotalCard({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="rounded-lg border border-border bg-bg-subtle/50 p-4 text-center">
      <p className="text-xs font-medium text-text-tertiary">{label}</p>
      <p className="mt-1 font-display text-xl font-bold tabular-nums text-text-primary">
        {formatNGN(amount)}
      </p>
    </div>
  )
}
```

Delta line:

```tsx
const deltaAbs = Math.abs(comparison.delta)
const isMore = comparison.delta > 0

<p className={cn('mt-4 text-sm font-medium', isMore ? 'text-red' : 'text-green')}>
  {isMore ? '▲' : '▼'} {formatNGN(deltaAbs)} {isMore ? 'more' : 'less'} than last month
  {comparison.previousTotal > 0
    ? ` (${isMore ? '+' : ''}${Math.round(comparison.deltaPercent * 100)}%)`
    : ' (no prior spending)'}
</p>
```

Triangle characters `▲` / `▼` are literals; no icon import needed.

Per-category table:

```tsx
<div className="mt-4 space-y-2">
  {comparison.perCategory.map((row) => (
    <div key={row.category.id} className="flex items-center gap-3">
      <CategoryIcon iconName={row.category.icon} size="sm" />
      <p className="min-w-0 flex-1 truncate text-sm text-text-primary">
        {row.category.name}
      </p>
      <p className="text-xs tabular-nums text-text-secondary">
        {formatNGN(row.currentAmount)}
      </p>
      <p className="text-xs tabular-nums text-text-tertiary">
        {formatNGN(row.previousAmount)}
      </p>
      <p
        className={cn(
          'w-16 text-right text-xs font-medium tabular-nums',
          row.delta > 0 ? 'text-red' : row.delta < 0 ? 'text-green' : 'text-text-secondary'
        )}
      >
        {row.delta > 0 ? '+' : row.delta < 0 ? '' : ''}
        {formatNGN(row.delta)}
      </p>
    </div>
  ))}
</div>
```

#### 4. Top 5 Categories (`components/analytics/top-categories-section.tsx`)

Hook: `useCategoryBreakdown(monthKey)` (same data as Spending by Category).
Skeleton: `TopCategoriesSkeleton`.

Imports:
```tsx
import { useCategoryBreakdown } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { TopCategoriesSkeleton } from '@/components/analytics/skeletons'
import { CategoryIcon } from '@/components/categories/category-icon'
import { formatNGN } from '@/lib/utils'
```

If `breakdown.length === 0`, return `null` (section hidden).

Render `breakdown.slice(0, 5)`:

```tsx
<ol className="space-y-3">
  {topFive.map((item, index) => (
    <li
      key={item.category.id}
      className="flex items-center gap-3"
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bg-subtle text-xs font-semibold text-text-secondary">
        {index + 1}
      </span>
      <CategoryIcon iconName={item.category.icon} size="sm" />
      <p className="min-w-0 flex-1 truncate text-sm text-text-primary">
        {item.category.name}
      </p>
      <p className="text-sm font-semibold tabular-nums text-text-primary">
        {formatNGN(item.amount)}
      </p>
      <p className="w-12 text-right text-xs tabular-nums text-text-secondary">
        {Math.round(item.percentOfTotal * 100)}%
      </p>
    </li>
  ))}
</ol>
```

#### 5. Money Leaks (`components/analytics/money-leaks-section.tsx`)

Hook: `useMoneyLeaks(monthKey)`.
Skeleton: `MoneyLeaksSkeleton`.

Imports:
```tsx
import { useMoneyLeaks } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { EmptyState } from '@/components/analytics/empty-state'
import { MoneyLeaksSkeleton } from '@/components/analytics/skeletons'
import { CategoryIcon } from '@/components/categories/category-icon'
import { formatNGN, cn } from '@/lib/utils'
import { CheckCircle2 } from 'lucide-react'
```

If `leaks === null`, return `null` (no budgets → hidden).

If `leaks.length === 0`, render empty state:

```tsx
<EmptyState
  icon={({ className }) => <CheckCircle2 className={cn(className, 'text-green')} />}
  title="No consistent overspending detected."
  description="Your budgets are holding steady."
/>
```

Use `CheckCircle2` from `lucide-react`. The icon is rendered green to match PAGE_SPECS §10 "green indicator" for the no-leaks empty state. The `EmptyState` component still applies its base sizing classes; the wrapper function merges `text-green` on top.

Leak card:

```tsx
<div className="rounded-lg border border-border bg-bg-subtle/50 p-3">
  <div className="flex items-center gap-3">
    <CategoryIcon iconName={leak.category.icon} size="sm" />
    <p className="min-w-0 flex-1 truncate text-sm font-medium text-text-primary">
      {leak.category.name}
    </p>
  </div>
  <p className="mt-2 text-xs text-text-secondary">
    Over budget for <span className="font-semibold text-text-primary">{leak.monthsOverBudget}</span> months in a row.
  </p>
  <p className="mt-1 text-xs text-text-secondary">
    Avg overspend:{' '}
    <span className="font-semibold tabular-nums text-red">
      {formatNGN(leak.averageOverspend)}
    </span>
    /month
  </p>
</div>
```

#### 6. Daily Trend (`components/analytics/daily-trend-section.tsx`)

Hook: `useDailyTrend(monthKey)`.
Skeleton: `DailyTrendSkeleton`.

Imports:
```tsx
import { useDailyTrend } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { DailyTrendSkeleton } from '@/components/analytics/skeletons'
import { ChartTooltip } from '@/components/analytics/chart-tooltip'
import { CHART_COLORS } from '@/lib/analytics'
import { formatMonthLabel } from '@/lib/dates'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
```

If every point has `amount === 0`, return `null` (section hidden).

Chart:

```tsx
<ResponsiveContainer width="100%" height={240}>
  <AreaChart data={points} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
    <defs>
      <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={CHART_COLORS[0]} stopOpacity={0.1} />
        <stop offset="100%" stopColor={CHART_COLORS[0]} stopOpacity={0} />
      </linearGradient>
    </defs>
    <XAxis
      dataKey="dayLabel"
      tick={{ fill: 'var(--color-text-tertiary)', fontSize: 10 }}
      axisLine={false}
      tickLine={false}
      interval="preserveStartEnd"
      minTickGap={24}
    />
    <YAxis
      tick={{ fill: 'var(--color-text-tertiary)', fontSize: 10 }}
      axisLine={false}
      tickLine={false}
      tickFormatter={(v) => `₦${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
    />
    <CartesianGrid stroke="var(--color-border)" vertical={false} />
    <Tooltip content={<ChartTooltip />} />
    <Area
      type="monotone"
      dataKey="amount"
      stroke={CHART_COLORS[0]}
      strokeWidth={2}
      fill="url(#trendFill)"
      activeDot={{ r: 4, fill: CHART_COLORS[0] }}
      dot={false}
    />
  </AreaChart>
</ResponsiveContainer>
```

**Behavior pinned:**
- Area fill gradient id is `trendFill` (unique on page; only one Daily Trend section exists).
- No dots on inactive points (`dot={false}`); active dot on hover.
- Grid lines horizontal only (`vertical={false}`), color `--color-border`.
- Y-axis labels compact to `₦Nk` when ≥ 1000.
- X-axis shows start/end day labels plus what fits; no rotation.

---

## Tokens + copy pinned

### Class lists reused verbatim

- Analytics page uses **no entrance animation** (`entrance-blur-in` is intentionally absent). Sections load independently via TanStack Query; adding a page-level entrance would fight the staggered skeleton reveals. This is a deliberate Phase 3 choice; a single entrance sweep is Phase 4 polish.
- Section card outer: `rounded-xl border border-border bg-bg-surface p-4 shadow-card md:p-5`
- Section heading: `font-display text-lg font-semibold text-text-primary`
- Large metric value: `font-display text-2xl font-bold tabular-nums md:text-3xl`
- Table row amount: `text-sm font-semibold tabular-nums text-text-primary`
- Muted label: `text-xs font-medium text-text-tertiary`
- Secondary text: `text-sm text-text-secondary`
- Tertiary text: `text-xs text-text-tertiary`
- Positive money: `text-green`
- Negative/danger money: `text-red`

### Colors

- Chart fills: `CHART_COLORS` from `lib/analytics.ts` (already pinned in P3-A).
- No red/amber as chart series colors.
- No hardcoded hex in components except Recharts `fill`/`stroke` using `CHART_COLORS`.

### Copy

| Location | Text |
|----------|------|
| Page title | `Analytics` |
| Page subtitle | `Charts and spending insights for your Naira.` |
| Insight banner | `Add more transactions to unlock full insights.` |
| Spending by Category heading | `Where your money went` |
| Spending by Category empty | `No expense transactions for {monthLabel}.` |
| Income vs Expenses labels | `Income`, `Expenses`, `Net` |
| Month-over-Month heading | `vs Last Month` |
| Month-over-Month delta suffix (no prior) | `(no prior spending)` |
| Top 5 heading | `Top 5 this month` |
| Money Leaks heading | `Money Leaks` |
| Money Leaks empty | `No consistent overspending detected.` |
| Money Leaks empty description | `Your budgets are holding steady.` |
| Daily Trend heading | `Daily spending — {monthLabel}` |

### Percent display

All percentages are computed from `percentOfTotal` (ratio 0..1): `Math.round(ratio * 100)}%`. One decimal is not used.

---

## Edge cases enumerated

| Scenario | Behavior |
|----------|----------|
| `< 5 transactions in month` | Insight banner renders; all sections still render with available data. |
| `0 expense transactions` | Category Breakdown shows empty state; Top 5 hidden; Daily Trend hidden. |
| `0 transactions total` | All metrics show `₦0.00`; Category Breakdown empty; Top 5, Month Comparison, Daily Trend hidden. |
| Previous month has 0 expenses, current > 0 | Month Comparison shows delta amount + `(no prior spending)`; no percent. |
| User has no budgets | Money Leaks section hidden entirely (`leaks === null`). |
| User has budgets but no leaks | Money Leaks shows green empty state. |
| `useMoneyLeaks` errors | Per-section error card with Retry. Other sections remain visible. |
| `useCategoryBreakdown` errors | Per-section error card; Top 5 (same hook) shows its own error card too. |
| Month switched | `keepPreviousData` prevents flash; skeletons appear only on first load or hard refetch. |
| Long category name | Truncated with `truncate` in table/list; chart Y-axis width fixed at 100px. |
| Daily trend all zero | Section hidden (no transactions). |

---

## Out of scope

| Item | Owner |
|------|-------|
| Recurring foundations/types/actions | P3-C |
| Recurring UI | P3-D |
| Dashboard recurring due banner | P3-E |
| Currency widget + `/api/rates` | P3-F |
| Settings completion | P3-G |
| Landing page | P3-H |
| Deployment | P3-I |
| Light-mode chart color values | Phase 4 |
| Fix pre-existing lint errors (`category-form-sheet.tsx`, `category-icon.tsx`, `theme-toggle.tsx`) | Separate task per `NOTES.md:190` |
| Multi-select transaction filters | Backlog |
| `goal_contributions` table | Phase 5 |
| Extract shared `Bone` helper | Phase 4 |

---

## Verification

Run in order. All must pass before claiming P3-B done.

### 1. `npx tsc --noEmit`
**Pass criterion:** exit 0, no output.

### 2. `npm run lint`
**Pass criterion:** exactly 3 errors remain in the same pre-existing files. No new errors in P3-B files. Filter with:
```bash
npm run lint 2>&1 | grep -E "^\s*[0-9]+:[0-9]+\s+error"
```

### 3. `npm run build`
**Pass criterion:** exit 0, all routes render.

### 4. Visual checks
- Open `/analytics` at 375px width. No horizontal scroll.
- Verify all 6 sections render with real data.
- Switch month using `MonthSelector`; data updates without page crash.
- If current month has < 5 transactions, insight banner appears.
- If no budgets, Money Leaks section is absent.
- Toggle theme; no broken colors (chart colors remain dark-value hex per Phase 4 plan).

### 5. No `git push`, no Vercel deploy
P3-B is local edits only. Commit/push only on Victor's explicit ask.

---

## Doc updates

### `PHASES.md`
Append to the Phase 3 implementation log (already started by P3-A):

```markdown
| P3-B  | 2026-07-30 HH:MM WAT | Analytics UI: `/analytics` full page with six independent sections (Spending by Category, Income vs Expenses, Month-over-Month, Top 5, Money Leaks, Daily Trend); reusable `SectionShell`, `EmptyState`, `ChartTooltip`; extended `getMonthIncomeExpense` with transaction count for insight banner; `getMoneyLeaks` returns `null` when no budgets exist. tsc/build pass; lint count unchanged. |
```

### `docs/PHASE-3-OVERVIEW.md`
In the chunks table, change the P3-B row's Status from `pending` to `done` (local convenience only).

---

## Disambiguation

| Short name | Full path | Purpose |
|------------|-----------|---------|
| analytics actions | `lib/actions/analytics.ts` | Server actions — DB queries + math. |
| analytics helpers | `lib/analytics.ts` | Client-safe display helpers — `CHART_COLORS`, `INSIGHT_TRANSACTION_THRESHOLD`. |
| analytics hooks | `lib/hooks/use-analytics.ts` | TanStack Query wrappers. |
| analytics page | `app/(app)/analytics/page.tsx` | Route entry point. |

---

## Final pre-implementation checklist (for Victor's review)

- [ ] `getMonthIncomeExpense` returns `{ income, expense, count }`
- [ ] `getMoneyLeaks` returns `null` when no budgets exist
- [ ] `useMonthIncomeExpense` / `useMoneyLeaks` hook types updated
- [ ] `app/(app)/analytics/page.tsx` renders `AnalyticsView`
- [ ] `AnalyticsView` composes header, month selector, insight banner, and 6 sections in PAGE_SPECS §10 order
- [ ] `SectionShell`, `EmptyState`, `ChartTooltip` created
- [ ] All six section components created and use the correct P3-A hook + skeleton
- [ ] Desktop grid layout: chart sections side-by-side, text-heavy sections full width
- [ ] `npx tsc --noEmit` exit 0
- [ ] `npm run lint` filtered — 3 errors, none in P3-B files
- [ ] `npm run build` exit 0
- [ ] Renders at 375px without horizontal scroll
- [ ] `PHASES.md` Phase 3 log + P3-B row appended
- [ ] `docs/PHASE-3-OVERVIEW.md` P3-B status: `done`
- [ ] No `git push`, no commit without Victor's explicit ask

---

## Hole coverage audit

| Hole | Closed by |
|------|-----------|
| P3-A action changes | Exact edits to `getMonthIncomeExpense` and `getMoneyLeaks` with rationale |
| Desktop layout | Grid classes and `lg:col-span-*` assignments pinned |
| Mobile order | Source order equals PAGE_SPECS §10 order |
| Chart component imports | Recharts components (`BarChart`, `AreaChart`, etc.) and props specified |
| Chart colors | `CHART_COLORS` from `lib/analytics.ts`; no new hardcoded hex |
| Tooltips | Shared `ChartTooltip` using `formatNGN` |
| Empty states | `EmptyState` component + per-section empty rules |
| Error states | Per-section retry pattern from budgets |
| Percent display | `Math.round(ratio * 100)}%` rule |
| Long labels | `truncate` + fixed Y-axis width |
| Insight banner threshold | `< INSIGHT_TRANSACTION_THRESHOLD` (5) using `count` from action |
| Money Leaks hide | `null` return when no budgets |
| No git push | Explicit verification item |
