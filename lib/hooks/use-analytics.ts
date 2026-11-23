'use client'

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getCategoryBreakdown,
  getDailyCategoryStacks,
  getDailyTrend,
  getMoneyLeaks,
  getMonthComparison,
  getMonthIncomeExpense,
} from '@/lib/actions/analytics'
import { currentMonthKey } from '@/lib/dates'
import { queryKeys } from '@/lib/query-keys'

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

export function useDailyCategoryStacks(monthKey: string = currentMonthKey()) {
  return useQuery({
    queryKey: queryKeys.analytics.dailyStacks(monthKey),
    queryFn: async () => {
      const result = await getDailyCategoryStacks(monthKey)
      if (!result.ok) throw new Error(result.error)
      return result.data
    },
    placeholderData: keepPreviousData,
  })
}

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
