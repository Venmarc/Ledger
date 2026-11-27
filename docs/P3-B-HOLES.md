# P3-B PLAN — Holes (implementer review)

**Review date:** 2026-07-30
**Method:** Plan-review technique from NOTES.md §29/07/2026 — read plan cold as implementer, list assumptions and gaps.

---

## 1. `cn` missing import in `ErrorState`

The plan's `ErrorState` component (lines 320–340) uses `cn(...)` in the outer `<div>` but imports only `AlertCircle` from `lucide-react`. No `import { cn } from '@/lib/utils'` is present. The component won't compile as written.

## 2. Grid wrapper divs cause layout gaps when sections return `null`

`AnalyticsView` unconditionally renders wrapper divs around each section:

```tsx
<div className="lg:col-span-2">
  <MoneyLeaksSection monthKey={monthKey} />
</div>
```

When a section returns `null` (Money Leaks when no budgets, Top 5 when no expenses, Month Comparison when both months are zero, Daily Trend when all-zero), the outer `<div>` still occupies its grid cell. This creates visible blank gaps in the page layout. The null check must be lifted to the wrapper level, or the wrapper must be conditional.

## 3. Month Comparison — delta = 0 renders nonsensical text

The plan's delta line logic:

```tsx
const isMore = comparison.delta > 0
<p>… {isMore ? '▲' : '▼'} {formatNGN(deltaAbs)} {isMore ? 'more' : 'less'} than last month</p>
```

When `delta === 0`, `isMore` is `false` → renders **"▼ ₦0.00 less than last month"**. "Less than last month" is misleading when spending is identical. No branch covers the zero-delta case.

## 4. `keepPreviousData` + `null` state causes stale flash (Money Leaks)

`useMoneyLeaks` uses `keepPreviousData`. If the user switches from a month where budgets exist (leaks = `MoneyLeak[]`) to a month with no budgets (leaks = `null`), `keepPreviousData` holds the old `MoneyLeak[]` during refetch. Since `isLoading` stays `false`, the section briefly renders leak cards from the previous month, then snaps to hidden when the new `null` data lands. The plan's edge-case table doesn't cover this transition.

## 5. Empty-state `SectionShell` ambiguity

The component template says every section returns `SectionShell` wrapping content after loading/error checks. But the plan's empty-state snippets (Category Breakdown no expenses, Money Leaks no leaks detected) show raw `EmptyState` JSX without the `SectionShell` wrapper or the section heading. The implementer must guess:

- Does "Where your money went" still appear when there are 0 expense transactions?
- Does "Money Leaks" still appear when there are no leaks detected but budgets exist?

The plan is silent on both.

## 6. `ChartTooltip` type may not match Recharts' actual `Tooltip` `content` prop

The plan defines:

```ts
type ChartTooltipProps = {
  active?: boolean
  payload?: Array<{ value: number; … }>
  label?: string
}
```

Recharts' `Tooltip` `content` prop expects `ContentType<ValueType, NameType>`, and its `payload` items' `value` is `string | number | undefined` (not strictly `number`). Passing `<ChartTooltip />` directly to `<Tooltip content={ChartTooltip} />` may produce a TypeScript error, depending on the Recharts version's type strictness.

## 7. Category Breakdown Y-axis — SVG clips, doesn't truncate with ellipsis

The plan says "Y-axis category labels truncated by the fixed `width={100}`" and relies on no rotation. SVG `<text>` elements inside Recharts Y-axis ticks clip visually — they don't get `…` ellipsis. The plan's edge-case table says "Long category name: Truncated with `truncate` in table/list; chart Y-axis width fixed at 100px." But the "truncate" only applies to the table below the chart; the chart itself has no ellipsis. Names of ~15+ characters will just disappear at the boundary.

## 8. Duplicate `useCategoryBreakdown` calls — undocumented

Both `CategoryBreakdownSection` and `TopCategoriesSection` call `useCategoryBreakdown(monthKey)` independently. TanStack Query deduplicates identical `queryKey`s, so only one network request fires. This is safe, but the plan doesn't document it. A junior implementer may try to "fix" this by lifting state or passing data as props, introducing unnecessary complexity.

## 9. `useMonthIncomeExpense` error silently swallowed in `AnalyticsView`

```tsx
const { data: incomeExpense } = useMonthIncomeExpense(monthKey)
const showInsightBanner =
  incomeExpense !== undefined &&
  incomeExpense.count < INSIGHT_TRANSACTION_THRESHOLD
```

If the query errors, `incomeExpense` is `undefined` → banner never shows. The `IncomeExpenseSection` renders its own error card for the same query. The plan documents neither this interaction nor the fact that the banner has no error fallback of its own.

## 10. `breakdownToChartData` color cycling without documentation

`CHART_COLORS` has 6 entries. If a user has 7+ expense categories in a month, `chartColorAt(index)` cycles back to azure at index 6. The plan doesn't mention this cycle behavior, and the visual result (two bars sharing the same color) could confuse an implementer reviewing their output.

## 11. No "current month in progress" signal

If the user views the current (incomplete) month, all analytics data reflects partial-month spending. There's no visual signal (e.g. "Month in progress — N days remaining") to explain why numbers look low compared to a complete month. The plan doesn't mention this UX consideration.
