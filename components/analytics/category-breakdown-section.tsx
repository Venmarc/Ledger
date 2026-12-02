'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { PieChart } from 'lucide-react'
import './chart-spring.css'
import { useDailyCategoryStacks } from '@/lib/hooks'
import { SectionShell } from '@/components/analytics/section-shell'
import { ErrorState } from '@/components/analytics/error-state'
import { EmptyState } from '@/components/analytics/empty-state'
import { CategoryBreakdownSkeleton } from '@/components/analytics/skeletons'
import { cn, formatNGN, formatNGNCompact } from '@/lib/utils'
import { formatMonthLabel } from '@/lib/dates'
import type { DailyCategoryStackSegment } from '@/lib/types/database'

const STACK_COLORS = [
  'var(--color-orange)',
  'var(--color-azure)',
  'var(--color-green)',
  'var(--color-amber)',
  'var(--color-text-secondary)',
] as const

const CHART_HEIGHT = 192

interface StackBucket {
  id: string
  label: string
  total: number
  segments: DailyCategoryStackSegment[]
}

function triggerDetent() {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(6)
  }
}

export function CategoryBreakdownSection({
  monthKey,
  className,
}: {
  monthKey: string
  className?: string
}) {
  const [cadence, setCadence] = useState<'day' | 'week'>('day')
  const [activeSelection, setActiveSelection] = useState<{
    scope: string
    index: number
  } | null>(null)
  const [plotWidth, setPlotWidth] = useState(0)
  const plotRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startIndex: number
    wasPinnedIndex: number | null
    dragged: boolean
  } | null>(null)

  const {
    data: dailyPoints,
    isLoading,
    isError,
    error,
    refetch,
  } = useDailyCategoryStacks(monthKey)

  const buckets = useMemo<StackBucket[]>(() => {
    const points = dailyPoints ?? []
    if (points.length === 0) return []

    if (cadence === 'day') {
      return points.map((p) => ({
        id: p.date,
        label: p.axisLabel,
        total: p.total,
        segments: p.segments,
      }))
    }

    const weeks: StackBucket[] = []
    for (let i = 0; i < points.length; i += 7) {
      const slice = points.slice(i, i + 7)
      const weekNum = Math.floor(i / 7) + 1
      const segMap = new Map<string, DailyCategoryStackSegment>()
      let total = 0

      for (const day of slice) {
        total += day.total
        for (const seg of day.segments) {
          const prev = segMap.get(seg.categoryId)
          if (prev) {
            prev.amount = Math.round((prev.amount + seg.amount) * 100) / 100
          } else {
            segMap.set(seg.categoryId, { ...seg })
          }
        }
      }

      const segments = Array.from(segMap.values()).sort(
        (a, b) => b.amount - a.amount
      )

      weeks.push({
        id: `${monthKey}-w${weekNum}`,
        label: `Week ${weekNum}`,
        total: Math.round(total * 100) / 100,
        segments,
      })
    }

    return weeks
  }, [dailyPoints, cadence, monthKey])

  useEffect(() => {
    const el = plotRef.current
    if (!el) return
    const update = () => setPlotWidth(el.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [isLoading, buckets.length])

  if (isLoading) return <CategoryBreakdownSkeleton className={className} />
  if (isError) {
    return (
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : 'Could not load category breakdown'
        }
        onRetry={refetch}
        className={className}
      />
    )
  }

  const totalSpent = buckets.reduce((sum, b) => sum + b.total, 0)

  if (buckets.length === 0 || totalSpent <= 0) {
    return (
      <SectionShell title="Spending Breakdown" className={className}>
        <EmptyState
          icon={PieChart}
          title={`No expense transactions for ${formatMonthLabel(monthKey)}.`}
        />
      </SectionShell>
    )
  }

  const scopeKey = `${monthKey}:${cadence}`
  const activeIndex =
    activeSelection?.scope === scopeKey ? activeSelection.index : null

  const maxTotal = buckets.reduce((max, b) => Math.max(max, b.total), 0)
  const activeBucket =
    activeIndex !== null ? (buckets[activeIndex] ?? null) : null

  const nominalGap = cadence === 'day' ? 6 : 16
  const count = Math.max(buckets.length, 1)
  const rawBarW =
    plotWidth > 0 ? (plotWidth - nominalGap * (count - 1)) / count : 12
  const gap =
    rawBarW < 3 && count > 1
      ? Math.max(2, (plotWidth - 3 * count) / (count - 1))
      : nominalGap
  const colWidth =
    plotWidth > 0 ? Math.max(3, (plotWidth - gap * (count - 1)) / count) : 12
  const step = colWidth + gap

  const activeHeightPx =
    activeBucket && maxTotal > 0
      ? activeBucket.total > 0
        ? Math.max(12, (activeBucket.total / maxTotal) * CHART_HEIGHT)
        : 10
      : 0
  const ringPad = 3
  const ringX = activeIndex !== null ? activeIndex * step - ringPad : 0
  const ringY =
    activeIndex !== null ? CHART_HEIGHT - activeHeightPx - ringPad - 5 : 0
  const ringW = colWidth + ringPad * 2
  const ringH = activeHeightPx + ringPad * 2

  const tipWidth = 176
  const colCenterX =
    activeIndex !== null ? activeIndex * step + colWidth / 2 : 0
  const placeLeft = plotWidth > 0 && colCenterX > plotWidth * 0.56
  const rawTipX =
    activeIndex !== null
      ? placeLeft
        ? activeIndex * step - tipWidth - 10
        : (activeIndex + 1) * step - gap + 10
      : 0
  const tipX = Math.max(0, Math.min(Math.max(0, plotWidth - tipWidth), rawTipX))
  const tipY = Math.max(0, Math.min(CHART_HEIGHT - 96, ringY))

  function indexFromClientX(clientX: number): number {
    const el = plotRef.current
    if (!el || buckets.length === 0) return 0
    const rect = el.getBoundingClientRect()
    const x = clientX - rect.left
    return Math.max(0, Math.min(buckets.length - 1, Math.floor(x / step)))
  }

  function selectIndex(idx: number, haptic: boolean) {
    setActiveSelection((prev) => {
      if (prev?.scope === scopeKey && prev.index === idx) {
        return prev
      }
      if (haptic) {
        triggerDetent()
      }
      return { scope: scopeKey, index: idx }
    })
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (buckets.length === 0) return
    const idx = indexFromClientX(e.clientX)
    const isTouchLike = e.pointerType !== 'mouse'
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startIndex: idx,
      wasPinnedIndex: activeIndex,
      dragged: false,
    }
    if (isTouchLike) {
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    selectIndex(idx, isTouchLike)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (buckets.length === 0) return
    const drag = dragRef.current
    if (drag && drag.pointerId === e.pointerId) {
      const idx = indexFromClientX(e.clientX)
      if (
        !drag.dragged &&
        (Math.abs(e.clientX - drag.startX) > 5 || idx !== drag.startIndex)
      ) {
        drag.dragged = true
      }
      selectIndex(idx, e.pointerType !== 'mouse')
      return
    }
    if (e.pointerType === 'mouse' && !drag) {
      selectIndex(indexFromClientX(e.clientX), false)
    }
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    dragRef.current = null
    if (e.type === 'pointercancel' || drag.dragged) {
      setActiveSelection(null)
      return
    }
    if (drag.wasPinnedIndex === drag.startIndex) {
      setActiveSelection(null)
    }
  }

  return (
    <section
      aria-label="Spending Breakdown"
      className={cn(
        'rounded-xl border border-border bg-bg-surface p-4 shadow-card md:p-5',
        className
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-text-primary">
            Spending Breakdown
          </h2>
          <p className="mt-0.5 text-sm font-semibold tabular-nums text-text-secondary">
            {formatNGN(activeBucket ? activeBucket.total : totalSpent)}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Grouping"
          className="inline-flex shrink-0 rounded-[12px] border border-border bg-bg-elevated p-[3px]"
        >
          {(['day', 'week'] as const).map((unit) => (
            <button
              key={unit}
              type="button"
              role="tab"
              aria-selected={cadence === unit}
              onClick={() => {
                setCadence(unit)
                setActiveSelection(null)
              }}
              className={cn(
                'lab-press min-h-[34px] cursor-pointer rounded-[8px] px-3 text-xs font-medium capitalize',
                cadence === unit
                  ? 'bg-bg-surface text-text-primary shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              )}
            >
              {unit}
            </button>
          ))}
        </div>
      </div>

      <div
        data-scrub={activeIndex !== null ? 'true' : undefined}
        className="stb-root select-none"
      >
        <div
          ref={plotRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={() => {
            if (!dragRef.current) {
              setActiveSelection(null)
            }
          }}
          style={{ height: `${CHART_HEIGHT}px`, touchAction: 'pan-y' }}
          className="relative w-full cursor-ew-resize"
        >
          <div className="absolute inset-x-0 bottom-0 h-px bg-border" />

          {buckets.map((bucket, idx) => {
            const totalHeightPx =
              maxTotal > 0 && bucket.total > 0
                ? Math.max(12, (bucket.total / maxTotal) * CHART_HEIGHT)
                : 0
            const isOn = activeIndex === idx
            const distance =
              activeIndex !== null ? Math.abs(idx - activeIndex) : null
            const nearLevel =
              distance === 1 ? '1' : distance === 2 ? '2' : undefined
            const segGap = 2
            const usableHeight = Math.max(
              bucket.segments.length * 4,
              totalHeightPx - segGap * Math.max(0, bucket.segments.length - 1)
            )

            return (
              <button
                key={`${scopeKey}-${bucket.id}`}
                type="button"
                aria-label={`${bucket.label} ${formatNGN(bucket.total)}`}
                data-on={isOn ? 'true' : undefined}
                data-near={nearLevel}
                onFocus={() =>
                  setActiveSelection({ scope: scopeKey, index: idx })
                }
                onBlur={() => setActiveSelection(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setActiveSelection(
                      isOn ? null : { scope: scopeKey, index: idx }
                    )
                  }
                }}
                style={{
                  left: `${idx * step}px`,
                  width: `${colWidth}px`,
                  ['--i' as string]: idx,
                }}
                className="stb-col stb-col-anim absolute bottom-0 top-0 flex cursor-ew-resize flex-col-reverse justify-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
              >
                {bucket.segments.length === 0 ? (
                  <span className="block h-[3px] w-full rounded-[2px] bg-border-strong/60" />
                ) : (
                  bucket.segments.map((seg, segIdx) => {
                    const segH =
                      bucket.total > 0
                        ? Math.max(4, (seg.amount / bucket.total) * usableHeight)
                        : 4
                    const c = STACK_COLORS[seg.toneIndex % STACK_COLORS.length]
                    return (
                      <span
                        key={seg.categoryId}
                        style={{
                          height: `${segH}px`,
                          marginTop:
                            segIdx === bucket.segments.length - 1
                              ? 0
                              : `${segGap}px`,
                          ['--c' as string]: c,
                        }}
                        className="stb-seg block w-full rounded-[4px]"
                      />
                    )
                  })
                )}
              </button>
            )
          })}

          <div
            aria-hidden="true"
            style={{
              width: `${ringW}px`,
              height: `${ringH}px`,
              transform: `translate3d(${ringX}px, ${ringY}px, 0)`,
            }}
            className="stb-ring"
          />

          <div
            aria-hidden="true"
            style={{
              width: `${tipWidth}px`,
              transform: `translate3d(${tipX}px, ${tipY}px, 0)`,
            }}
            className="stb-tip rounded-[10px] border border-border-strong bg-bg-elevated px-2.5 py-2 shadow-lg"
          >
            {activeBucket && (
              <>
                <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-text-secondary">
                    {activeBucket.label}
                  </span>
                  <span className="font-semibold tabular-nums text-text-primary">
                    {formatNGNCompact(activeBucket.total)}
                  </span>
                </div>
                {activeBucket.segments.length > 0 && (
                  <div className="space-y-1">
                    {activeBucket.segments.map((seg) => {
                      const c =
                        STACK_COLORS[seg.toneIndex % STACK_COLORS.length]
                      return (
                        <div
                          key={seg.categoryId}
                          className="flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="flex min-w-0 items-center gap-1.5 text-text-secondary">
                            <i
                              style={{ backgroundColor: c }}
                              className="block h-2 w-2 shrink-0 rounded-[2px]"
                            />
                            <span className="truncate">{seg.categoryName}</span>
                          </span>
                          <span className="shrink-0 tabular-nums text-text-primary">
                            {formatNGNCompact(seg.amount)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] tabular-nums text-text-tertiary">
          <span>{buckets[0]?.label}</span>
          <span>{buckets[Math.floor(buckets.length / 2)]?.label}</span>
          <span>{buckets[buckets.length - 1]?.label}</span>
        </div>
      </div>
    </section>
  )
}
