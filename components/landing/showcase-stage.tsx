'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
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
  LANTERN_PRESET,
  mountLedgerGradient,
  type MountedLedgerGradient,
} from '@/lib/gradient-engine/webgl-gradient'
import { cn } from '@/lib/utils'

type StageBeat =
  | 'overview'
  | 'aim-add'
  | 'tap-add'
  | 'quick-add'
  | 'tap-save'
  | 'saving'
  | 'payoff'

const LOOP_MS = 16000

function beatForElapsed(elapsed: number): StageBeat {
  if (elapsed < 2200) return 'overview'
  if (elapsed < 3500) return 'aim-add'
  if (elapsed < 4200) return 'tap-add'
  if (elapsed < 7400) return 'quick-add'
  if (elapsed < 8200) return 'tap-save'
  if (elapsed < 9400) return 'saving'
  return 'payoff'
}

function zoomStyleForBeat(
  beat: StageBeat,
  reducedMotion: boolean
): { transform: string; transformOrigin: string } {
  if (reducedMotion) {
    return { transform: 'scale(1)', transformOrigin: '50% 50%' }
  }
  switch (beat) {
    case 'aim-add':
      return { transform: 'scale(1.12)', transformOrigin: '92% 90%' }
    case 'tap-add':
      return { transform: 'scale(1.16)', transformOrigin: '92% 90%' }
    case 'quick-add':
      return { transform: 'scale(1.06)', transformOrigin: '50% 60%' }
    case 'tap-save':
      return { transform: 'scale(1.13)', transformOrigin: '50% 78%' }
    case 'saving':
      return { transform: 'scale(1.08)', transformOrigin: '50% 78%' }
    case 'payoff':
      return { transform: 'scale(1)', transformOrigin: '50% 42%' }
    default:
      return { transform: 'scale(1)', transformOrigin: '50% 50%' }
  }
}

function cursorStyleForBeat(beat: StageBeat): {
  left: string
  top: string
  opacity: number
  pressed: boolean
  rippleKey: string | null
} {
  switch (beat) {
    case 'overview':
      return {
        left: '64%',
        top: '38%',
        opacity: 0,
        pressed: false,
        rippleKey: null,
      }
    case 'aim-add':
      return {
        left: 'calc(100% - 38px)',
        top: 'calc(100% - 38px)',
        opacity: 1,
        pressed: false,
        rippleKey: null,
      }
    case 'tap-add':
      return {
        left: 'calc(100% - 38px)',
        top: 'calc(100% - 38px)',
        opacity: 1,
        pressed: true,
        rippleKey: 'add',
      }
    case 'quick-add':
      return {
        left: '50%',
        top: 'calc(50% + 128px)',
        opacity: 1,
        pressed: false,
        rippleKey: null,
      }
    case 'tap-save':
      return {
        left: '50%',
        top: 'calc(50% + 128px)',
        opacity: 1,
        pressed: true,
        rippleKey: 'save',
      }
    case 'saving':
      return {
        left: '50%',
        top: 'calc(50% + 128px)',
        opacity: 0.75,
        pressed: false,
        rippleKey: null,
      }
    default:
      return {
        left: '70%',
        top: '44%',
        opacity: 0,
        pressed: false,
        rippleKey: null,
      }
  }
}

function StageCursor({
  left,
  top,
  opacity,
  pressed,
  rippleKey,
}: {
  left: string
  top: string
  opacity: number
  pressed: boolean
  rippleKey: string | null
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-30 transition-[left,top,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      style={{ left, top, opacity }}
    >
      {rippleKey && (
        <span
          key={rippleKey}
          className="ledger-stage-ripple absolute -left-4 -top-4 h-8 w-8 rounded-full border-2 border-orange"
        />
      )}
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        className={cn(
          '-ml-1 -mt-1 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] transition-transform duration-150',
          pressed ? 'scale-90' : 'scale-100'
        )}
      >
        <path
          d="M5.5 3.2L18.6 12.6L12.1 13.7L9.3 19.7L5.5 3.2Z"
          fill="#FFFFFF"
          stroke="#0A0A0A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

export function ShowcaseStage() {
  const { theme } = useTheme()
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gradientRef = useRef<MountedLedgerGradient | null>(null)
  const themeRef = useRef(theme)
  const [beat, setBeat] = useState<StageBeat>('overview')
  const [inView, setInView] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    themeRef.current = theme
    gradientRef.current?.setParams(
      theme === 'light' ? LANTERN_PRESET.light : LANTERN_PRESET.dark
    )
  }, [theme])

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
      themeRef.current === 'light' ? LANTERN_PRESET.light : LANTERN_PRESET.dark
    )
    gradientRef.current = handle
    return () => {
      handle.unmount()
      gradientRef.current = null
    }
  }, [])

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
      const next = beatForElapsed(elapsed)
      setBeat((prev) => (prev === next ? prev : next))
      raf = window.requestAnimationFrame(tick)
    }

    raf = window.requestAnimationFrame(tick)
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      start = 0
    }
  }, [inView, reducedMotion])

  const sheetOpen =
    beat === 'quick-add' || beat === 'tap-save' || beat === 'saving'
  const savedPressed = beat === 'tap-save' || beat === 'saving'
  const updated = beat === 'payoff'

  const expensesText = updated ? '₦280,507.20' : '₦272,007.20'
  const balanceText = updated ? '₦1,611,077.83' : '₦1,619,577.83'
  const transportSpentText = updated ? '₦32,500' : '₦24,000'
  const transportRemainingText = updated
    ? '₦7,500 remaining · 81%'
    : '₦16,000 remaining · 60%'
  const transportWidth = updated ? '81%' : '60%'

  const zoomStyle = zoomStyleForBeat(beat, reducedMotion)
  const cursorState = cursorStyleForBeat(beat)

  return (
    <section
      id="showcase"
      ref={sectionRef}
      aria-label="Interactive Ledger transaction flow walkthrough"
      className="ledger-reveal relative mx-auto w-full max-w-[1100px] px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
          10-Second Logging
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-text-primary md:text-4xl">
          Log one ₦ expense. Watch every total adjust.
        </h2>
      </div>

      <div className="relative overflow-hidden rounded-[14px] border border-border bg-bg-surface p-4 shadow-elevated sm:p-7 md:p-10">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg-base/25 via-transparent to-bg-base/35"
        />

        <div className="relative z-10 mx-auto max-w-[680px] overflow-hidden rounded-[14px] border border-border-strong bg-bg-base/95 shadow-elevated backdrop-blur-md">
          <div
            className="relative transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={zoomStyle}
          >
            <div className="flex items-center justify-between border-b border-border bg-bg-surface px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-border bg-bg-elevated">
                  <Image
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
                  'inline-flex h-11 w-11 items-center justify-center rounded-full bg-orange text-orange-btn-text shadow-[0_6px_18px_rgba(249,115,22,0.38)] transition-all duration-200',
                  sheetOpen
                    ? 'scale-90 opacity-0'
                    : beat === 'tap-add'
                      ? 'scale-90 opacity-100 ring-4 ring-orange/35'
                      : 'scale-100 opacity-100'
                )}
              >
                <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
              </span>
            </div>

            <div
              className={cn(
                'absolute inset-0 z-20 flex items-center justify-center bg-bg-base/65 p-3 backdrop-blur-[3px] transition-opacity duration-200 sm:p-5',
                sheetOpen
                  ? 'pointer-events-auto opacity-100'
                  : 'pointer-events-none opacity-0'
              )}
              aria-hidden={!sheetOpen}
            >
              <div
                className={cn(
                  'w-full max-w-[400px] rounded-[14px] border border-border-strong bg-bg-surface p-4 shadow-elevated transition-transform duration-300',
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
                  <div className="rounded-[10px] border border-orange bg-bg-elevated px-3.5 py-2.5">
                    <p className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary">
                      Amount (NGN)
                    </p>
                    <p className="mt-0.5 text-2xl font-bold tabular-nums tracking-tight text-text-primary">
                      ₦8,500.00
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[10px] border border-border bg-bg-elevated px-3 py-2">
                      <p className="text-[10px] text-text-tertiary">Category</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-azure">
                        <Car className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Transport</span>
                      </p>
                    </div>
                    <div className="rounded-[10px] border border-border bg-bg-elevated px-3 py-2">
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

                  <div className="rounded-[10px] border border-border bg-bg-elevated px-3 py-2">
                    <p className="text-[10px] text-text-tertiary">Note</p>
                    <p className="mt-0.5 text-xs font-medium text-text-primary">
                      Bolt to Victoria Island
                    </p>
                  </div>

                  <div
                    className={cn(
                      'flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-sm font-bold transition-all duration-150',
                      beat === 'saving'
                        ? 'bg-green text-orange-btn-text'
                        : 'bg-orange text-orange-btn-text',
                      savedPressed && beat === 'tap-save' && 'scale-[0.97]'
                    )}
                  >
                    {beat === 'saving' ? (
                      <>
                        <Check
                          className="h-4 w-4 stroke-[2.5]"
                          aria-hidden="true"
                        />
                        <span>Saved to Ledger</span>
                      </>
                    ) : (
                      <span>Save Expense</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {!reducedMotion && <StageCursor {...cursorState} />}
          </div>
        </div>
      </div>
    </section>
  )
}
