import type { CategoryBreakdown } from '@/lib/types/database'

export const CHART_COLORS = [
  '#38BDF8',
  '#F97316',
  '#22C55E',
  '#A78BFA',
  '#FB923C',
  '#34D399',
] as const

export function chartColorAt(index: number): string {
  return CHART_COLORS[index % CHART_COLORS.length]
}

export function breakdownToChartData(items: CategoryBreakdown[]) {
  return items.map((item, index) => ({
    name: item.category.name,
    amount: item.amount,
    percent: item.percentOfTotal,
    color: chartColorAt(index),
  }))
}

export const INSIGHT_TRANSACTION_THRESHOLD = 5
