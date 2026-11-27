'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Car,
  Check,
  CreditCard,
  Plus,
  Utensils,
  X,
} from 'lucide-react'
import { useTheme } from '@/components/theme-provider'
import {
  mountLedgerGradient,
  type LedgerGradientParams,
} from '@/lib/gradient-engine/webgl-gradient'
import { cn } from '@/lib/utils'

const DARK_GRADIENT: LedgerGradientParams = {
  kind: 'ribbon',
  colors: ['#F97316', '#38BDF8', '#EA6C0A', '#0EA5E9'],
  background: '#0A0A0A',
  speed: 0.55,
  loopSeconds: 20,
  scale: 1.05,
  warp: 0.42,
  blur: 0.38,
  grain: 0.08,
  seed: 4,
}

const LIGHT_GRADIENT: LedgerGradientParams = {
  kind: 'ribbon',
  colors: ['#F97316', '#0369A1', '#FB923C', '#38BDF8'],
  background: '#FAFAFA',
  speed: 0.5,
  loopSeconds: 20,
  scale: 1.05,
  warp: 0.38,
  blur: 0.42,
  grain: 0.05,
  seed: 4,
}

type StageBeat = 'overview' | 'quick-add' | 'saving' | 'payoff'

const LOOP_MS = 16000

const STEP_LABELS: { id: StageBeat; label: string }[] = [
  { id: 'overview', label: '01 · Overview' },
  { id: 'quick-add', label: '02 · Quick Add ₦' },
  { id: 'payoff', label: '03 · Live Budget & Balance' },
]

export function ShowcaseStage() {
  const { theme } = useTheme()
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [beat, setBeat] = useState<StageBeat>('overview')
  const [inView, setInView] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setReducedMotion(mq.matches)
      if (mq.matches) {
        setBeat('payoff')
      }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const handle = mountLedgerGradient(
      canvas,
      theme === 'light' ? LIGHT_GRADIENT : DARK_GRADIENT
    )
    return () => handle.unmount()
  }, [theme])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting))
      },
      { threshold: 0.2 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (reducedMotion || !inView) return

    let start = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const elapsed = (now - start) % LOOP_MS
      if (elapsed < 3400) {
        setBeat('overview')
      } else if (elapsed < 7600) {
        setBeat('quick-add')
      } else if (elapsed < 9000) {
        setBeat('saving')
      } else {
        setBeat('payoff')
      }
      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      start = 0
    }
  }, [inView, reducedMotion])

  const sheetOpen = beat === 'quick-add' || beat === 'saving'
  const updated = beat === 'payoff'

  const expensesText = updated ? '₦280,507.20' : '₦272,007.20'
  const balanceText = updated ? '₦1,611,077.83' : '₦1,619,577.83'
  const transportSpentText = updated ? '₦32,500' : '₦24,000'
  const transportRemainingText = updated
    ? '₦7,500 remaining · 81%'
    : '₦16,000 remaining · 60%'
  const transportWidth = updated ? '81%' : '60%'

  const activePill: StageBeat =
    beat === 'saving' ? 'quick-add' : beat

  return (
    <section
      id="showcase"
      ref={sectionRef}
      aria-label="Interactive Ledger transaction flow walkthrough"
      className="ledger-reveal relative mx-auto w-full max-w-[1100px] px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
            10-Second Logging
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-text-primary md:text-4xl">
            Log one ₦ expense. Watch every total adjust.
          </h2>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Walkthrough stages"
        >
          {STEP_LABELS.map((step) => {
            const isActive = activePill === step.id
            return (
              <span
                key={step.id}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors duration-200',
                  isActive
                    ? 'border-orange/50 bg-orange-muted text-orange'
                    : 'border-border bg-bg-surface text-text-tertiary'
                )}
              >
                {step.label}
              </span>
            )
          })}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[14px] border border-border bg-bg-surface p-4 shadow-elevated sm:p-7 md:p-10">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg-base/35 via-transparent to-bg-base/45"
        />

        <div className="relative z-10 mx-auto max-w-[680px]">
          <div className="relative overflow-hidden rounded-[14px] border border-border-strong bg-bg-base/95 shadow-elevated backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-border bg-bg-surface px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-border bg-bg-elevated">
                  <img
                    src="/logo.svg"
                    alt=""
                    width={15}
                    height={15}
                    className="h-3.5 w-3.5"
                  />
                </span>
                <div>
                  <p className="font-display text-sm font-bold leading-none text-text-primary">
                    November 2026
                  </p>
                  <p className="mt-1 text-[11px] text-text-tertiary">
                    Africa/Lagos · NGN
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-elevated px-3 py-1 text-xs font-medium text-text-secondary">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                    updated ? 'bg-amber' : 'bg-green'
                  )}
                />
                {updated ? 'Budget threshold alert' : 'On track'}
              </span>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="rounded-[10px] border border-border bg-bg-surface p-4 shadow-card">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-xs font-medium text-text-tertiary">
                      Income
                    </p>
                    <p className="mt-1 text-sm font-semibold tabular-nums text-green sm:text-base">
                      ₦325,000.00
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-text-tertiary">
                      Expenses
                    </p>
                    <p
                      className={cn(
                        'mt-1 text-sm font-semibold tabular-nums transition-colors duration-200 sm:text-base',
                        updated ? 'text-orange' : 'text-amber'
                      )}
                    >
                      {expensesText}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-text-tertiary">
                      Balance
                    </p>
                    <p className="mt-1 text-sm font-semibold tabular-nums text-green sm:text-base">
                      {balanceText}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                    <div
                      className="h-full rounded-full bg-azure transition-[width] duration-500 ease-out"
                      style={{ width: updated ? '86%' : '84%' }}
                    />
                  </div>
                  <p className="text-xs tabular-nums text-text-tertiary">
                    {expensesText} of ₦325,000.00 available spent this month
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div
                  className={cn(
                    'rounded-[10px] border bg-bg-surface p-4 shadow-card transition-colors duration-300',
                    updated ? 'border-amber/60' : 'border-border'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-neutral-muted text-neutral">
                        <Car className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-medium text-text-primary">
                        Transport
                      </span>
                    </div>
                    <span className="text-xs tabular-nums text-text-tertiary">
                      ₦40,000
                    </span>
                  </div>

                  <div
                    className="mt-3 h-2 w-full overflow-hidden rounded-full bg-bg-subtle"
                    role="meter"
                    aria-valuenow={updated ? 81 : 60}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Transport budget progress"
                  >
                    <div
                      className={cn(
                        'h-full rounded-full transition-[width,background-color] duration-500 ease-out',
                        updated ? 'bg-amber' : 'bg-azure'
                      )}
                      style={{ width: transportWidth }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="text-text-secondary">
                      {transportSpentText} spent
                    </span>
                    <span
                      className={cn(
                        'font-medium transition-colors duration-200',
                        updated ? 'text-amber' : 'text-azure'
                      )}
                    >
                      {transportRemainingText}
                    </span>
                  </div>
                </div>

                <div className="rounded-[10px] border border-border bg-bg-surface p-4 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-neutral-muted text-neutral">
                        <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-medium text-text-primary">
                        Feeding
                      </span>
                    </div>
                    <span className="text-xs tabular-nums text-text-tertiary">
                      ₦60,000
                    </span>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-bg-subtle">
                    <div
                      className="h-full rounded-full bg-azure"
                      style={{ width: '70%' }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2 text-xs tabular-nums">
                    <span className="text-text-secondary">₦42,000 spent</span>
                    <span className="font-medium text-azure">
                      ₦18,000 remaining · 70%
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-[10px] border border-border bg-bg-surface p-4 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-tertiary">
                    Recent Activity
                  </span>
                  <span className="text-xs font-medium text-azure">
                    {updated ? '3 entries' : '2 entries'}
                  </span>
                </div>

                <div className="mt-2.5 divide-y divide-border">
                  <div
                    className={cn(
                      'grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out',
                      updated
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    )}
                  >
                    <div className="min-h-0">
                      <div className="flex items-center justify-between gap-3 rounded-[8px] bg-orange-muted/35 px-2.5 py-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-text-primary">
                            Bolt to Victoria Island
                          </p>
                          <p className="text-[11px] text-text-secondary">
                            Just now · Transport · Transfer
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold tabular-nums text-orange">
                          -₦8,500.00
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-text-primary">
                        Bought 5GB data on my phone
                      </p>
                      <p className="text-[11px] text-text-tertiary">
                        Today · Airtime / Data
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-text-primary">
                      -₦2,500.00
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-text-primary">
                        Shawarma on the way back
                      </p>
                      <p className="text-[11px] text-text-tertiary">
                        Yesterday · Feeding
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-text-primary">
                      -₦1,800.00
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-4 right-4 z-10">
              <span
                className={cn(
                  'inline-flex h-11 w-11 items-center justify-center rounded-full bg-orange text-orange-btn-text shadow-[0_6px_18px_rgba(249,115,22,0.38)] transition-transform duration-200',
                  sheetOpen ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
                )}
              >
                <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
              </span>
            </div>

            <div
              className={cn(
                'absolute inset-0 z-20 flex items-end justify-center bg-bg-base/65 p-3 backdrop-blur-[3px] transition-opacity duration-200 sm:items-center sm:p-5',
                sheetOpen
                  ? 'pointer-events-auto opacity-100'
                  : 'pointer-events-none opacity-0'
              )}
              aria-hidden={!sheetOpen}
            >
              <div
                className={cn(
                  'w-full max-w-[400px] rounded-[14px] border border-border-strong bg-bg-elevated p-4 shadow-elevated transition-transform duration-300',
                  sheetOpen ? 'translate-y-0' : 'translate-y-6'
                )}
              >
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div>
                    <p className="font-display text-sm font-bold text-text-primary">
                      Quick Add Expense
                    </p>
                    <p className="text-[11px] text-text-tertiary">
                      Saved directly to November 2026
                    </p>
                  </div>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border text-text-tertiary">
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-3.5 space-y-3">
                  <div className="rounded-[10px] border border-orange bg-bg-surface px-3.5 py-2.5">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
                      Amount (NGN)
                    </p>
                    <p className="mt-0.5 text-2xl font-bold tabular-nums tracking-tight text-text-primary">
                      ₦8,500.00
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[10px] border border-border bg-bg-surface px-3 py-2">
                      <p className="text-[10px] text-text-tertiary">Category</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-azure">
                        <Car className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Transport</span>
                      </p>
                    </div>
                    <div className="rounded-[10px] border border-border bg-bg-surface px-3 py-2">
                      <p className="text-[10px] text-text-tertiary">Method</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-text-primary">
                        <CreditCard
                          className="h-3.5 w-3.5 text-text-secondary"
                          aria-hidden="true"
                        />
                        <span>Transfer</span>
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[10px] border border-border bg-bg-surface px-3 py-2">
                    <p className="text-[10px] text-text-tertiary">Note</p>
                    <p className="mt-0.5 text-xs font-medium text-text-primary">
                      Bolt to Victoria Island
                    </p>
                  </div>

                  <div
                    className={cn(
                      'flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-sm font-bold transition-colors duration-150',
                      beat === 'saving'
                        ? 'bg-green text-orange-btn-text'
                        : 'bg-orange text-orange-btn-text'
                    )}
                  >
                    {beat === 'saving' ? (
                      <>
                        <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                        <span>Saved to Ledger</span>
                      </>
                    ) : (
                      <span>Save Expense</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
