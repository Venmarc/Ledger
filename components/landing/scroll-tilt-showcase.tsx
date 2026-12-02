'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t)
}

const TABLIST_SHELL_STYLE = {
  '--r-outer': '12px',
  '--r-border': '1px',
  '--r-pad': '3px',
  '--r-own': '6px',
} as CSSProperties

const PHONE_FRAME_SHELL_STYLE = {
  '--r-outer': '22px',
  '--r-border': '1px',
  '--r-pad': '4px',
  '--r-own': '14px',
} as CSSProperties

export function ScrollTiltShowcase() {
  const [csvStep, setCsvStep] = useState<'upload' | 'preview'>('preview')
  const gridRef = useRef<HTMLDivElement>(null)
  const leftCardRef = useRef<HTMLElement>(null)
  const rightCardRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const grid = gridRef.current
    const leftCard = leftCardRef.current
    const rightCard = rightCardRef.current
    if (!grid || !leftCard || !rightCard) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktopQuery = window.matchMedia('(min-width: 768px)')

    const clearStyles = () => {
      leftCard.style.transform = ''
      leftCard.style.opacity = ''
      rightCard.style.transform = ''
      rightCard.style.opacity = ''
    }

    let raf = 0
    let lastProgress = -1

    const applyTilt = (
      el: HTMLElement,
      side: -1 | 1,
      progress: number
    ) => {
      const eased = smoothstep(progress)
      const inv = 1 - eased
      const rotZ = side * 10 * inv
      const rotY = -side * 12 * inv
      const tx = side * 18 * inv
      const ty = 56 * inv
      const scale = 0.93 + 0.07 * eased
      const opacity = 0.52 + 0.48 * eased
      el.style.transform = `perspective(1200px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`
      el.style.opacity = opacity.toFixed(3)
    }

    const computeProgress = (): number => {
      const rect = grid.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const startY = vh * 0.9
      const endY = vh * 0.12
      return clamp01((startY - rect.top) / Math.max(1, startY - endY))
    }

    const tick = () => {
      raf = 0
      if (motionQuery.matches || !desktopQuery.matches) {
        clearStyles()
        return
      }
      const progress = computeProgress()
      if (Math.abs(progress - lastProgress) > 0.0005) {
        lastProgress = progress
        applyTilt(leftCard, -1, progress)
        applyTilt(rightCard, 1, progress)
      }
      raf = window.requestAnimationFrame(tick)
    }

    const sync = () => {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
      lastProgress = -1
      if (motionQuery.matches || !desktopQuery.matches) {
        clearStyles()
        return
      }
      raf = window.requestAnimationFrame(tick)
    }

    sync()
    motionQuery.addEventListener('change', sync)
    desktopQuery.addEventListener('change', sync)
    window.addEventListener('resize', sync)

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      motionQuery.removeEventListener('change', sync)
      desktopQuery.removeEventListener('change', sync)
      window.removeEventListener('resize', sync)
      clearStyles()
    }
  }, [])

  return (
    <section
      id="features"
      aria-label="Ledger analytics and CSV import proof"
      className="ledger-tilt-section relative w-full bg-bg-base"
    >
      <div className="mx-auto w-full max-w-[1100px] px-5 py-16 md:px-10 md:py-28">
        <div className="ledger-reveal mb-12 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-text-primary md:text-4xl">
            Real screens from daily Naira tracking.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-text-secondary">
            Inspect category velocity day by day, or import full bank and mobile
            money statements without manual entry.
          </p>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 md:gap-10"
        >
          <article
            ref={leftCardRef}
            className="ledger-tilt-card ledger-tilt-card--left flex flex-col overflow-hidden rounded-[24px] border border-border bg-bg-surface p-6 shadow-elevated sm:p-8"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azure">
              Spending Analytics
            </p>
            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
              Spot where your Naira actually goes.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Stacked daily bars break down spending by category alongside
              income, expenses, and monthly deltas.
            </p>

            <div className="mt-7 flex justify-center">
              <div
                style={PHONE_FRAME_SHELL_STYLE}
                className="ledger-concentric-shell relative w-full max-w-[270px] border-border-strong bg-bg-elevated shadow-elevated"
              >
                <div className="ledger-concentric-inner relative aspect-[750/1624] w-full overflow-hidden bg-bg-base">
                  <Image
                    src="/mobile-dark-analytics.png"
                    alt="Ledger mobile Analytics page showing daily stacked category bars and Income vs Expenses totals in Naira"
                    fill
                    sizes="(max-width: 768px) 270px, 270px"
                    className="ledger-theme-img-dark object-cover object-top"
                  />
                  <Image
                    src="/mobile-light-analytics.png"
                    alt="Ledger mobile Analytics page showing daily stacked category bars and Income vs Expenses totals in Naira"
                    fill
                    sizes="(max-width: 768px) 270px, 270px"
                    className="ledger-theme-img-light object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </article>

          <article
            ref={rightCardRef}
            className="ledger-tilt-card ledger-tilt-card--right flex flex-col overflow-hidden rounded-[24px] border border-border bg-bg-surface p-6 shadow-elevated sm:p-8"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
              Bulk CSV Import
            </p>
            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
              Drop a bank CSV. Skip manual entry.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
              Upload PalmPay or bank statements directly. Extra columns are
              filtered out before previewing totals.
            </p>

            <div className="mt-7 flex flex-col items-center">
              <div
                style={PHONE_FRAME_SHELL_STYLE}
                className="ledger-concentric-shell relative w-full max-w-[270px] border-border-strong bg-bg-elevated shadow-elevated"
              >
                <div className="ledger-concentric-inner relative aspect-[750/1624] w-full overflow-hidden bg-bg-base">
                  <div
                    className={cn(
                      'absolute inset-0 transition-opacity duration-200',
                      csvStep === 'upload' ? 'opacity-100' : 'opacity-0'
                    )}
                  >
                    <Image
                      src="/csv-import-upload-dark.png"
                      alt="Ledger mobile Import CSV sheet prompting to choose a CSV file"
                      fill
                      sizes="(max-width: 768px) 270px, 270px"
                      className="ledger-theme-img-dark object-cover object-top"
                    />
                    <Image
                      src="/csv-import-upload-light.png"
                      alt="Ledger mobile Import CSV sheet prompting to choose a CSV file"
                      fill
                      sizes="(max-width: 768px) 270px, 270px"
                      className="ledger-theme-img-light object-cover object-top"
                    />
                  </div>
                  <div
                    className={cn(
                      'absolute inset-0 transition-opacity duration-200',
                      csvStep === 'preview' ? 'opacity-100' : 'opacity-0'
                    )}
                  >
                    <Image
                      src="/csv-import-preview-dark.png"
                      alt="Ledger mobile Import CSV preview showing ready to import transactions and Naira income and expense totals"
                      fill
                      sizes="(max-width: 768px) 270px, 270px"
                      className="ledger-theme-img-dark object-cover object-top"
                    />
                    <Image
                      src="/csv-import-preview-light.png"
                      alt="Ledger mobile Import CSV preview showing ready to import transactions and Naira income and expense totals"
                      fill
                      sizes="(max-width: 768px) 270px, 270px"
                      className="ledger-theme-img-light object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="CSV import view"
                style={TABLIST_SHELL_STYLE}
                className="ledger-concentric-shell mt-5 inline-flex gap-0.5 border-border bg-bg-elevated"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={csvStep === 'upload'}
                  onClick={() => setCsvStep('upload')}
                  className={cn(
                    'ledger-concentric-inner min-h-[34px] cursor-pointer px-3.5 text-xs font-medium transition-colors duration-150',
                    csvStep === 'upload'
                      ? 'bg-bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  Upload
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={csvStep === 'preview'}
                  onClick={() => setCsvStep('preview')}
                  className={cn(
                    'ledger-concentric-inner min-h-[34px] cursor-pointer px-3.5 text-xs font-medium transition-colors duration-150',
                    csvStep === 'preview'
                      ? 'bg-bg-surface text-text-primary shadow-xs'
                      : 'text-text-secondary hover:text-text-primary'
                  )}
                >
                  Preview
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
