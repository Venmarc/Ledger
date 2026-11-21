import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

function parseAmount(amount: number | string): number {
  const value = typeof amount === 'string' ? parseFloat(amount) : amount
  return Number.isFinite(value) ? value : 0
}

export function formatNGN(amount: number | string): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(parseAmount(amount))
}

export function formatNGNWhole(amount: number | string): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(parseAmount(amount)))
}

export const NGN_K_COMPACT_MIN = 15_000
export const NGN_M_COMPACT_MIN = 1_000_000

function trimDecimals(n: number, maxDecimals: number): string {
  return n.toFixed(maxDecimals).replace(/\.?0+$/, '')
}

export function formatNGNCompact(amount: number | string): string {
  const n = parseAmount(amount)
  const sign = n < 0 ? '-' : ''
  const abs = Math.abs(n)

  if (abs < NGN_K_COMPACT_MIN) {
    return formatNGNWhole(n)
  }

  if (abs < NGN_M_COMPACT_MIN) {
    let k = Math.round((abs / 1000) * 10) / 10
    if (k >= 1000) k = 999.9
    return `${sign}₦${trimDecimals(k, 1)}k`
  }

  const m = Math.round((abs / 1_000_000) * 100) / 100
  return `${sign}₦${trimDecimals(m, 2)}M`
}
