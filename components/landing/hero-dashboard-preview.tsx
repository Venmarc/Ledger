'use client'

import {
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Car,
  LayoutDashboard,
  Plus,
  Receipt,
  Repeat,
  Target,
  Utensils,
  Wallet,
} from 'lucide-react'

const RECENT_ROWS = [
  {
    id: 'tx-1',
    title: 'Bought 5GB data on my phone',
    category: 'Airtime / Data',
    amount: '-₦2,500.00',
    income: false,
  },
  {
    id: 'tx-2',
    title: 'Shawarma & drink',
    category: 'Feeding',
    amount: '-₦3,200.00',
    income: false,
  },
  {
    id: 'tx-3',
    title: 'Client UI sprint payout',
    category: 'Freelance',
    amount: '+₦180,000.00',
    income: true,
  },
] as const

const BUDGET_ROWS = [
  {
    id: 'b-feeding',
    name: 'Feeding',
    spent: '₦42.0k',
    limit: '₦60.0k',
    remaining: '₦18.0k left',
    pct: 70,
    warn: false,
  },
  {
    id: 'b-transport',
    name: 'Transport',
    spent: '₦32.5k',
    limit: '₦40.0k',
    remaining: '₦7.5k left',
    pct: 81,
    warn: true,
  },
] as const

function MobileDashboardCard() {
  return (
    <div className="relative overflow-hidden rounded-[14px] border border-border bg-bg-base p-4 text-left shadow-elevated">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-border bg-bg-surface">
            <img
              src="/logo.svg"
              alt=""
              width={16}
              height={16}
              className="h-4 w-4"
            />
          </span>
          <div>
            <p className="font-display text-xs font-bold leading-tight text-text-primary">
              Ledger
            </p>
            <p className="text-[10px] text-text-tertiary">November 2026</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-bg-surface px-2.5 py-1 text-[11px] font-medium text-text-primary">
          <ChevronLeft className="h-3 w-3 text-text-tertiary" aria-hidden="true" />
          <span>Nov</span>
          <ChevronRight className="h-3 w-3 text-text-tertiary" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-3 rounded-[10px] border border-border bg-bg-surface p-3 shadow-card">
        <div className="grid grid-cols-3 gap-2">
          <div>
            <p className="text-[10px] font-medium text-text-tertiary">Income</p>
            <p className="mt-0.5 text-xs font-semibold tabular-nums text-green">
              ₦325k
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-text-tertiary">Expenses</p>
            <p className="mt-0.5 text-xs font-semibold tabular-nums text-amber">
              ₦272k
            </p>
          </div>
          <div>
            <p className="text-[10px] font-medium text-text-tertiary">Balance</p>
            <p className="mt-0.5 text-xs font-semibold tabular-nums text-green">
              ₦1.62M
            </p>
          </div>
        </div>

        <div className="mt-2.5 space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
            <div className="h-full w-[84%] rounded-full bg-azure" />
          </div>
          <p className="text-[10px] tabular-nums text-text-tertiary">
            ₦272,007 of ₦325,000 spent
          </p>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2">
        {BUDGET_ROWS.map((b) => (
          <div
            key={b.id}
            className="rounded-[10px] border border-border bg-bg-surface p-2.5 shadow-card"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[11px] font-medium text-text-primary">
                {b.name}
              </span>
              <span className="text-[10px] tabular-nums text-text-tertiary">
                {b.limit}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
              <div
                className={
                  b.warn
                    ? 'h-full rounded-full bg-amber'
                    : 'h-full rounded-full bg-azure'
                }
                style={{ width: `${b.pct}%` }}
              />
            </div>
            <p
              className={
                b.warn
                  ? 'mt-1.5 text-[10px] font-medium tabular-nums text-amber'
                  : 'mt-1.5 text-[10px] font-medium tabular-nums text-azure'
              }
            >
              {b.remaining}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-2.5 rounded-[10px] border border-border bg-bg-surface p-2.5 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-text-primary">
            Recent
          </span>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-azure">
            View all
            <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 divide-y divide-border">
          {RECENT_ROWS.slice(0, 2).map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-2 py-1.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-text-primary">
                  {row.title}
                </p>
                <p className="text-[10px] text-text-tertiary">{row.category}</p>
              </div>
              <span className="shrink-0 text-[11px] font-semibold tabular-nums text-text-primary">
                {row.amount}
              </span>
            </div>
          ))}
        </div>
      </div>

      <span
        aria-hidden="true"
        className="absolute bottom-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-orange text-orange-btn-text shadow-[0_6px_16px_rgba(249,115,22,0.35)]"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
      </span>
    </div>
  )
}

export function HeroDashboardPreview() {
  return (
    <div className="relative w-full">
      <div className="mx-auto w-full max-w-[390px] lg:hidden">
        <MobileDashboardCard />
      </div>

      <div className="relative hidden lg:block">
        <div className="overflow-hidden rounded-[14px] border border-border bg-bg-base shadow-elevated">
          <div className="grid grid-cols-[148px_1fr]">
            <aside className="flex flex-col justify-between border-r border-border bg-bg-surface p-3">
              <div>
                <div className="flex items-center gap-2 px-1.5 py-1">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] border border-border bg-bg-elevated">
                    <img
                      src="/logo.svg"
                      alt=""
                      width={14}
                      height={14}
                      className="h-3.5 w-3.5"
                    />
                  </span>
                  <span className="font-display text-sm font-bold tracking-tight text-text-primary">
                    Ledger
                  </span>
                </div>

                <div className="mt-4 space-y-1 text-xs">
                  <div className="flex items-center gap-2 rounded-[8px] bg-azure-muted px-2.5 py-1.5 font-semibold text-azure">
                    <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Dashboard</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-text-secondary">
                    <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Transactions</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-text-secondary">
                    <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Budgets</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-text-secondary">
                    <Target className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Goals</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-text-secondary">
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Analytics</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-text-secondary">
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Recurring</span>
                  </div>
                </div>
              </div>

              <div className="rounded-[8px] border border-border bg-bg-elevated px-2.5 py-2">
                <p className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
                  Currency
                </p>
                <p className="mt-0.5 text-xs font-semibold tabular-nums text-text-primary">
                  NGN (₦) · Live
                </p>
              </div>
            </aside>

            <div className="space-y-3.5 p-4 text-left">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold text-text-primary">
                    Good morning, Victor
                  </p>
                  <p className="text-[11px] text-text-tertiary">
                    Your Naira overview at a glance.
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-surface px-3 py-1 text-xs font-medium text-text-primary">
                  <ChevronLeft className="h-3.5 w-3.5 text-text-tertiary" aria-hidden="true" />
                  <span>November 2026</span>
                  <ChevronRight className="h-3.5 w-3.5 text-text-tertiary" aria-hidden="true" />
                </div>
              </div>

              <div className="rounded-[10px] border border-border bg-bg-surface p-3.5 shadow-card">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-text-tertiary">
                      Income
                    </p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums text-green">
                      ₦325,000.00
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-text-tertiary">
                      Expenses
                    </p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums text-amber">
                      ₦272,007.20
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-text-tertiary">
                      Balance
                    </p>
                    <p className="mt-0.5 text-sm font-semibold tabular-nums text-green">
                      ₦1,619,577.83
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                    <div className="h-full w-[84%] rounded-full bg-azure" />
                  </div>
                  <p className="text-[11px] tabular-nums text-text-tertiary">
                    ₦272,007.20 of ₦325,000.00 available spent this month
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {BUDGET_ROWS.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-[10px] border border-border bg-bg-surface p-3 shadow-card"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-neutral-muted text-neutral">
                          {b.id === 'b-feeding' ? (
                            <Utensils className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Car className="h-3 w-3" aria-hidden="true" />
                          )}
                        </span>
                        <span className="text-xs font-medium text-text-primary">
                          {b.name}
                        </span>
                      </div>
                      <span className="text-[11px] tabular-nums text-text-tertiary">
                        {b.limit}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                      <div
                        className={
                          b.warn
                            ? 'h-full rounded-full bg-amber'
                            : 'h-full rounded-full bg-azure'
                        }
                        style={{ width: `${b.pct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums">
                      <span className="text-text-secondary">
                        {b.spent} spent
                      </span>
                      <span
                        className={
                          b.warn
                            ? 'font-medium text-amber'
                            : 'font-medium text-azure'
                        }
                      >
                        {b.remaining}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-[10px] border border-border bg-bg-surface p-3 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-text-primary">
                    Recent Transactions
                  </span>
                  <span className="text-[11px] font-medium text-azure">
                    View all
                  </span>
                </div>
                <div className="mt-2 divide-y divide-border">
                  {RECENT_ROWS.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-3 py-1.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-text-primary">
                          {row.title}
                        </p>
                        <p className="text-[10px] text-text-tertiary">
                          {row.category}
                        </p>
                      </div>
                      <span
                        className={
                          row.income
                            ? 'shrink-0 text-xs font-semibold tabular-nums text-green'
                            : 'shrink-0 text-xs font-semibold tabular-nums text-text-primary'
                        }
                      >
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute -bottom-6 -right-4 w-[212px] xl:-right-7">
          <MobileDashboardCard />
        </div>
      </div>
    </div>
  )
}
