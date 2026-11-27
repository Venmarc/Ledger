'use client'

import { useState } from 'react'
import Image from 'next/image'
import { BarChart3, FileSpreadsheet } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ScrollTiltShowcase() {
  const [csvStep, setCsvStep] = useState<'upload' | 'preview'>('preview')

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
        <article className="ledger-tilt-card ledger-tilt-card--left overflow-hidden rounded-[14px] border border-border bg-bg-surface p-6 shadow-elevated sm:p-8">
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
                  src="/analytics-breakdown-mobile.png"
                  alt="Ledger mobile Analytics page showing daily stacked category bars and Income vs Expenses totals in Naira"
                  fill
                  sizes="(max-width: 768px) 270px, 270px"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        </article>

        <article className="ledger-tilt-card ledger-tilt-card--right overflow-hidden rounded-[14px] border border-border bg-bg-surface p-6 shadow-elevated sm:p-8">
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
