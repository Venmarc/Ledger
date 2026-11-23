export type TransactionType = 'income' | 'expense'

export type PaymentMethod = 'Cash' | 'Card' | 'Transfer' | 'POS' | 'Other'

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'Card',
  'Transfer',
  'POS',
  'Other',
]

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  base_currency: string
  timezone: string
  default_payment_method: PaymentMethod | null
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  user_id: string
  name: string
  type: TransactionType
  icon: string
  is_default: boolean
  is_archived: boolean
  created_at: string
}

export interface Transaction {
  id: string
  user_id: string
  category_id: string
  amount: string
  type: TransactionType
  transaction_date: string
  description: string | null
  notes: string | null
  payment_method: PaymentMethod | null
  tags: string[] | null
  recurring_id: string | null
  created_at: string
  updated_at: string
}

export type CategorySummary = Pick<
  Category,
  'id' | 'name' | 'icon' | 'type' | 'is_default' | 'is_archived'
>

export interface TransactionWithCategory extends Transaction {
  categories: CategorySummary | null
}

export interface MonthSummary {
  income: number
  expense: number
  balance: number
  carriedIn: number
  expenseRatio: number
}

export type DateRangePreset =
  | 'this_month'
  | 'last_month'
  | 'last_3_months'
  | 'this_year'
  | 'custom'

export interface TransactionListFilters {
  dateRange: DateRangePreset
  customFrom: string | null
  customTo: string | null
  type: 'all' | TransactionType
  categoryIds: string[]
  paymentMethod: PaymentMethod | 'all'
  search: string
}

export interface QuickAddDraft {
  amount: string
  type: TransactionType
  category_id: string | null
  payment_method: PaymentMethod | null
  description: string
  notes: string
  tags: string[]
  transaction_date: string
  isDirty: boolean
}

export const DEFAULT_TRANSACTION_FILTERS: TransactionListFilters = {
  dateRange: 'this_month',
  customFrom: null,
  customTo: null,
  type: 'all',
  categoryIds: [],
  paymentMethod: 'all',
  search: '',
}

export function createEmptyQuickAddDraft(
  transactionDate: string
): QuickAddDraft {
  return {
    amount: '',
    type: 'expense',
    category_id: null,
    payment_method: null,
    description: '',
    notes: '',
    tags: [],
    transaction_date: transactionDate,
    isDirty: false,
  }
}

export interface Budget {
  id: string
  user_id: string
  category_id: string
  period: 'monthly'
  month: string
  amount: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface BudgetWithActual extends Budget {
  actual: number
  limit: number
  ratio: number
  categories: CategorySummary | null
}

export interface BudgetMonthSummary {
  totalBudgeted: number
  totalSpent: number
  remaining: number
}

export interface SavingsGoal {
  id: string
  user_id: string
  title: string
  description: string | null
  target_amount: string
  current_amount: string
  target_date: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface SavingsGoalView extends SavingsGoal {
  current: number
  target: number
  ratio: number
  isCompleted: boolean
}

export interface RecurringTemplate {
  id: string
  user_id: string
  category_id: string
  amount: string
  type: TransactionType
  description: string | null
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  next_date: string
  is_active: boolean
  created_at: string
}

export interface RecurringTemplateWithCategory extends RecurringTemplate {
  categories: CategorySummary | null
}

export interface CategoryBreakdown {
  category: CategorySummary
  amount: number
  percentOfTotal: number
}

export interface CategoryMonthComparison {
  category: CategorySummary
  currentAmount: number
  previousAmount: number
  delta: number
}

export interface MonthComparison {
  currentMonthKey: string
  previousMonthKey: string
  currentTotal: number
  previousTotal: number
  delta: number
  deltaPercent: number
  perCategory: CategoryMonthComparison[]
}

export interface DailyTrendPoint {
  date: string
  dayLabel: string
  amount: number
}

export interface MoneyLeak {
  category: CategorySummary
  monthsOverBudget: number
  averageOverspend: number
}

export interface DailyCategoryStackSegment {
  categoryId: string
  categoryName: string
  amount: number
  toneIndex: number
}

export interface DailyCategoryStackPoint {
  date: string
  dayLabel: string
  axisLabel: string
  total: number
  segments: DailyCategoryStackSegment[]
}
