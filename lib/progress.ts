export const BUDGET_WARNING_THRESHOLD = 0.75

export function clampRatio(ratio: number): number {
  if (!Number.isFinite(ratio) || ratio < 0) return 0
  return ratio
}

export function ratioToPercent(ratio: number): number {
  return Math.round(clampRatio(ratio) * 100)
}

export function budgetFillClass(
  ratio: number
): 'bg-azure' | 'bg-amber' | 'bg-red' {
  const r = clampRatio(ratio)
  if (r >= 1) return 'bg-red'
  if (r >= BUDGET_WARNING_THRESHOLD) return 'bg-amber'
  return 'bg-azure'
}

export function goalFillClass(ratio: number): 'text-azure' | 'text-green' {
  return clampRatio(ratio) >= 1 ? 'text-green' : 'text-azure'
}

export function goalBarFillClass(ratio: number): 'bg-azure' | 'bg-green' {
  return clampRatio(ratio) >= 1 ? 'bg-green' : 'bg-azure'
}

export function barWidthPercent(ratio: number): number {
  return Math.min(100, ratioToPercent(clampRatio(ratio)))
}

export function remainingAmount(limit: number, actual: number): number {
  return Math.round((limit - actual) * 100) / 100
}

export function isOverBudget(limit: number, actual: number): boolean {
  return actual > limit
}

export function budgetRemainingTextClass(
  totalBudgeted: number,
  remaining: number
): 'text-green' | 'text-amber' | 'text-red' {
  if (remaining < 0) return 'text-red'
  if (totalBudgeted <= 0) return 'text-green'
  const fractionLeft = remaining / totalBudgeted
  if (fractionLeft > 0.25) return 'text-green'
  return 'text-amber'
}

export function budgetStatusTextClass(
  ratio: number
): 'text-azure' | 'text-amber' | 'text-red' {
  const r = clampRatio(ratio)
  if (r >= 1) return 'text-red'
  if (r >= BUDGET_WARNING_THRESHOLD) return 'text-amber'
  return 'text-azure'
}
