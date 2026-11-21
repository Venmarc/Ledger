import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  createEmptyQuickAddDraft,
  DEFAULT_TRANSACTION_FILTERS,
  type PaymentMethod,
  type QuickAddDraft,
  type TransactionListFilters,
} from '@/lib/types/database'
import { todayInLagos } from '@/lib/dates'

interface UIState {
  quickAddOpen: boolean
  setQuickAddOpen: (open: boolean) => void
  editingTransactionId: string | null
  setEditingTransactionId: (id: string | null) => void
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
  recurringBannerDismissed: boolean
  setRecurringBannerDismissed: (dismissed: boolean) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      quickAddOpen: false,
      setQuickAddOpen: (open) => set({ quickAddOpen: open }),
      editingTransactionId: null,
      setEditingTransactionId: (id) => set({ editingTransactionId: id }),
      sidebarCollapsed: true,
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      recurringBannerDismissed: false,
      setRecurringBannerDismissed: (dismissed) =>
        set({ recurringBannerDismissed: dismissed }),
    }),
    {
      name: 'ledger-ui-store',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
)

interface QuickAddDraftState {
  draft: QuickAddDraft
  openedWithDraft: boolean
  setDraft: (patch: Partial<QuickAddDraft>) => void
  replaceDraft: (draft: QuickAddDraft) => void
  markDirty: () => void
  clearDraft: () => void
  ensureDraftForOpen: (defaultPaymentMethod?: PaymentMethod | null) => {
    restored: boolean
  }
}

export const useQuickAddDraftStore = create<QuickAddDraftState>()(
  persist(
    (set, get) => ({
      draft: createEmptyQuickAddDraft(todayInLagos()),
      openedWithDraft: false,
      setDraft: (patch) =>
        set((state) => ({
          draft: {
            ...state.draft,
            ...patch,
            isDirty: true,
          },
        })),
      replaceDraft: (draft) => set({ draft }),
      markDirty: () =>
        set((state) => ({ draft: { ...state.draft, isDirty: true } })),
      clearDraft: () =>
        set({
          draft: createEmptyQuickAddDraft(todayInLagos()),
          openedWithDraft: false,
        }),
      ensureDraftForOpen: (defaultPaymentMethod) => {
        const { draft } = get()
        if (draft.isDirty) {
          set({ openedWithDraft: true })
          return { restored: true }
        }
        set({
          draft: {
            ...createEmptyQuickAddDraft(todayInLagos()),
            payment_method: defaultPaymentMethod ?? null,
          },
          openedWithDraft: false,
        })
        return { restored: false }
      },
    }),
    {
      name: 'ledger-quick-add-draft',
      partialize: (state) => ({ draft: state.draft }),
    }
  )
)

interface TransactionFilterState {
  filters: TransactionListFilters
  setFilters: (patch: Partial<TransactionListFilters>) => void
  resetFilters: () => void
}

export const useTransactionFilterStore = create<TransactionFilterState>()(
  (set) => ({
    filters: { ...DEFAULT_TRANSACTION_FILTERS },
    setFilters: (patch) =>
      set((state) => ({
        filters: { ...state.filters, ...patch },
      })),
    resetFilters: () =>
      set({ filters: { ...DEFAULT_TRANSACTION_FILTERS } }),
  })
)
