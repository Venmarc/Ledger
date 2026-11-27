'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PillCtaProps {
  href: string
  restLabel: string
  hoverLabel?: string
  className?: string
}

export function PillCta({
  href,
  restLabel,
  hoverLabel,
  className,
}: PillCtaProps) {
  const activeHoverLabel = hoverLabel ?? restLabel

  return (
    <Link
      href={href}
      className={cn(
        'ledger-pill-cta pressable group relative inline-flex h-12 cursor-pointer items-center justify-center overflow-hidden rounded-full px-7 text-base font-bold tracking-tight select-none',
        className
      )}
    >
      <span className="ledger-pill-cta__fill" aria-hidden="true" />
      <span className="ledger-pill-cta__slot relative z-10 inline-flex items-center gap-2 overflow-hidden">
        <span className="ledger-pill-cta__text ledger-pill-cta__text--rest inline-flex items-center gap-2">
          <span>{restLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </span>
        <span
          className="ledger-pill-cta__text ledger-pill-cta__text--hover inline-flex items-center gap-2"
          aria-hidden="true"
        >
          <span>{activeHoverLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </span>
      </span>
    </Link>
  )
}
