import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfYear,
  endOfYear,
} from 'date-fns'
import type { DateRangePreset, RecurringTemplate } from '@/lib/types/database'

export const LAGOS_TZ = 'Africa/Lagos'

export function todayInLagos(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: LAGOS_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

export function currentMonthKey(now: Date = new Date()): string {
  return todayInLagos(now).slice(0, 7)
}

export function monthStart(monthKeyOrDate: string): string {
  const key = monthKeyOrDate.slice(0, 7)
  return `${key}-01`
}

export function monthEnd(monthKey: string): string {
  const start = parseISO(monthStart(monthKey))
  return format(endOfMonth(start), 'yyyy-MM-dd')
}

export function formatMonthLabel(monthKey: string): string {
  const d = parseISO(monthStart(monthKey))
  return format(d, 'MMMM yyyy')
}

export function formatDayHeader(dateStr: string, now: Date = new Date()): string {
  const today = todayInLagos(now)
  if (dateStr === today) return 'Today'

  const yesterday = format(
    addDays(parseISO(today), -1),
    'yyyy-MM-dd'
  )
  if (dateStr === yesterday) return 'Yesterday'

  return format(parseISO(dateStr), 'EEEE d MMM')
}

export function formatRowDate(dateStr: string, now: Date = new Date()): string {
  const today = todayInLagos(now)
  if (dateStr === today) return 'Today'
  const yesterday = format(addDays(parseISO(today), -1), 'yyyy-MM-dd')
  if (dateStr === yesterday) return 'Yesterday'
  return format(parseISO(dateStr), 'EEE d MMM')
}

export function formatRowDateShort(dateStr: string, now: Date = new Date()): string {
  const today = todayInLagos(now)
  if (dateStr === today) return 'Today'
  const yesterday = format(addDays(parseISO(today), -1), 'yyyy-MM-dd')
  if (dateStr === yesterday) return 'Yesterday'
  return format(parseISO(dateStr), 'EEE MM/dd')
}

export function formatDateLabel(dateStr: string): string {
  return format(parseISO(dateStr), 'EEEE, MMMM d, yyyy')
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const base = startOfMonth(parseISO(monthStart(monthKey)))
  const shifted = subMonths(base, -delta)
  return format(startOfMonth(shifted), 'yyyy-MM')
}

export function resolveDateRange(
  preset: DateRangePreset,
  customFrom: string | null,
  customTo: string | null,
  now: Date = new Date()
): { from: string; to: string } {
  const today = todayInLagos(now)
  const todayDate = parseISO(today)

  switch (preset) {
    case 'this_month':
      return {
        from: format(startOfMonth(todayDate), 'yyyy-MM-dd'),
        to: format(endOfMonth(todayDate), 'yyyy-MM-dd'),
      }
    case 'last_month': {
      const last = subMonths(todayDate, 1)
      return {
        from: format(startOfMonth(last), 'yyyy-MM-dd'),
        to: format(endOfMonth(last), 'yyyy-MM-dd'),
      }
    }
    case 'last_3_months': {
      const start = startOfMonth(subMonths(todayDate, 2))
      return {
        from: format(start, 'yyyy-MM-dd'),
        to: today,
      }
    }
    case 'this_year':
      return {
        from: format(startOfYear(todayDate), 'yyyy-MM-dd'),
        to: format(endOfYear(todayDate), 'yyyy-MM-dd'),
      }
    case 'custom':
      return {
        from: customFrom ?? format(startOfMonth(todayDate), 'yyyy-MM-dd'),
        to: customTo ?? today,
      }
    default:
      return {
        from: format(startOfMonth(todayDate), 'yyyy-MM-dd'),
        to: today,
      }
  }
}

export type GoalTargetLabel = {
  text: string
  tone: 'muted' | 'amber' | 'red'
}

export function formatGoalTargetLabel(
  targetDate: string | null,
  now?: Date
): GoalTargetLabel | null {
  if (!targetDate) return null
  const todayStr = todayInLagos(now)
  const target = parseISO(targetDate)
  const today = parseISO(todayStr)
  const daysLeft = differenceInCalendarDays(target, today)

  if (daysLeft < 0) {
    return { text: `Past due · ${format(target, 'd MMM yyyy')}`, tone: 'red' }
  }
  if (daysLeft === 0) {
    return { text: 'Due today', tone: 'red' }
  }
  if (daysLeft <= 7) {
    return { text: `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`, tone: 'red' }
  }
  if (daysLeft <= 30) {
    return { text: `${daysLeft} days left`, tone: 'amber' }
  }
  return { text: `Target: ${format(target, 'd MMM yyyy')}`, tone: 'muted' }
}

export function advanceRecurringDate(
  dateStr: string,
  frequency: RecurringTemplate['frequency']
): string {
  const date = parseISO(dateStr)
  const next =
    frequency === 'daily'
      ? addDays(date, 1)
      : frequency === 'weekly'
        ? addWeeks(date, 1)
        : frequency === 'monthly'
          ? addMonths(date, 1)
          : addYears(date, 1)
  return format(next, 'yyyy-MM-dd')
}

export const RECURRING_FREQUENCY_LABEL: Record<
  RecurringTemplate['frequency'],
  string
> = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
}

export type RecurringDueLabel = {
  text: string
  tone: 'amber' | 'red'
}

export function formatRecurringDueLabel(
  nextDate: string,
  now?: Date
): RecurringDueLabel {
  const todayStr = todayInLagos(now)
  const daysOverdue = differenceInCalendarDays(
    parseISO(todayStr),
    parseISO(nextDate)
  )
  if (daysOverdue <= 0) return { text: 'Due today', tone: 'amber' }
  return {
    text: `${daysOverdue} ${daysOverdue === 1 ? 'day' : 'days'} overdue`,
    tone: 'red',
  }
}

