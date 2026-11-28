'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { BarChart3, FileSpreadsheet } from 'lucide-react'
import { cn } from '@/lib/utils'

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function ScrollTiltShowcase() {
  const [csvStep, setCsvStep] = useState<'upload' | 'preview'>('preview')
  const leftCardRef = useRef<HTMLElement>(null)
  const rightCardRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const leftCard = leftCardRef.current
    const rightCard = rightCardRef.current
    if (!leftCard || !rightCard) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktopQuery = window.matchMedia('(min-width: 768px)')

    const clearStyles = () => {
      leftCard.style.transform = ''
      leftCard.style.opacity = ''
      rightCard.style.transform = ''
      rightCard.style.opacity = ''
    }

    let raf = 0
    let lastLeft = -1
    let lastRight = -1

    const applyTilt = (
      el: HTMLElement,
      side: -1 | 1,
      progress: number
    ) => {
      const eased = 1 - Math.pow(1 - progress, 2.2)
      const inv = 1 - eased
      const rotZ = side * 7 * inv
      const rotY = -side * 9 * inv
      const ty = 42 * inv
      const scale = 0.95 + 0.05 * eased
      const opacity = 0.62 + 0.38 * eased
      el.style.transform = `perspective(1200px) rotate(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
      el.style.opacity = opacity.toFixed(3)
    }

    const computeProgress = (el: HTMLElement): number => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const startY = vh * 0.98
      const endY = vh * 0.28
      return clamp01((startY - rect.top) / Math.max(1, startY - endY))
    }

    const tick = () => {
      raf = 0
      if (motionQuery.matches || !desktopQuery.matches) {
        clearStyles()
        return
      }
      const pLeft = computeProgress(leftCard)
      const pRight = computeProgress(rightCard)
      if (Math.abs(pLeft - lastLeft) > 0.0005) {
        lastLeft = pLeft
        applyTilt(leftCard, -1, pLeft)
      }
      if (Math.abs(pRight - lastRight) > 0.0005) {
        lastRight = pRight
        applyTilt(rightCard, 1, pRight)
      }
      raf = window.requestAnimationFrame(tick)
    }

    const sync = () => {
      if (raf) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
      lastLeft = -1
      lastRight = -1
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
      className="ledger-tilt-section relative mx-auto w-full max-w-[1100px] px-5 py-16 md:px-10 md:py-28"
    >
      <div className="ledger-reveal mb-12 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-azure">
          Built For Daily Discipline
        </p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-text-primary md:text-4xl">
          Real screens from daily Naira tracking.
        </h2>
        <p className="mt-3 text-base leading-relaxed text-text-secondary">
          Inspect category velocity day by day, or import full bank and mobile
          money statements without manual entry.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-10">
        <article
          ref={leftCardRef}
          className="ledger-tilt-card ledger-tilt-card--left overflow-hidden rounded-[14px] border border-border bg-bg-surface p-6 shadow-elevated sm:p-8"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated px-3 py-1 text-xs font-semibold text-azure">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              Spending Analytics
            </span>
            <span className="text-xs font-medium tabular-nums text-text-tertiary">
              Day · Week · Month
            </span>
          </div>

          <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
            Spot where your Naira actually goes.
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Stacked daily bars break down every category at a glance, paired
            with Income vs Expenses totals and month-over-month deltas.
          </p>

          <div className="mt-7 flex justify-center">
            <div className="relative w-full max-w-[270px] overflow-hidden rounded-[14px] border border-border-strong bg-bg-base shadow-elevated">
              <div className="relative aspect-[750/1624] w-full">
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
          className="ledger-tilt-card ledger-tilt-card--right overflow-hidden rounded-[14px] border border-border bg-bg-surface p-6 shadow-elevated sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated px-3 py-1 text-xs font-semibold text-orange">
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              Bulk CSV Import
            </span>

            <div
              role="tablist"
              aria-label="CSV import step"
              className="inline-flex rounded-[10px] border border-border bg-bg-elevated p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={csvStep === 'upload'}
                onClick={() => setCsvStep('upload')}
                className={cn(
                  'min-h-[32px] cursor-pointer rounded-[8px] px-2.5 text-xs font-medium transition-colors duration-150',
                  csvStep === 'upload'
                    ? 'bg-bg-surface text-text-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                1 · Upload
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={csvStep === 'preview'}
                onClick={() => setCsvStep('preview')}
                className={cn(
                  'min-h-[32px] cursor-pointer rounded-[8px] px-2.5 text-xs font-medium transition-colors duration-150',
                  csvStep === 'preview'
                    ? 'bg-bg-surface text-text-primary shadow-xs'
                    : 'text-text-secondary hover:text-text-primary'
                )}
              >
                2 · 101 Ready
              </button>
            </div>
          </div>

          <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
            Drop a bank CSV. Skip manual entry.
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            Upload PalmPay or bank exports with Date, Type, and Amount columns.
            Extra columns are filtered out before previewing totals.
          </p>

          <div className="mt-7 flex justify-center">
            <div className="relative w-full max-w-[270px] overflow-hidden rounded-[14px] border border-border-strong bg-bg-base shadow-elevated">
              <div className="relative aspect-[750/1624] w-full">
                <Image
                  src="/csv-import-upload-mobile.png"
                  alt="Ledger mobile Import CSV sheet prompting to choose a CSV file"
                  fill
                  sizes="(max-width: 768px) 270px, 270px"
                  className={cn(
                    'object-cover object-top transition-opacity duration-200',
                    csvStep === 'upload' ? 'opacity-100' : 'opacity-0'
                  )}
                />
                <Image
                  src="/csv-import-preview-mobile.png"
                  alt="Ledger mobile Import CSV preview showing 101 ready to import transactions and Naira income and expense totals"
                  fill
                  sizes="(max-width: 768px) 270px, 270px"
                  className={cn(
                    'object-cover object-top transition-opacity duration-200',
                    csvStep === 'preview' ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
