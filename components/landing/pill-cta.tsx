'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PillCtaProps {
  href: string
  restLabel: string
  hoverLabel?: string
  external?: boolean
  icon?: ReactNode
  showArrow?: boolean
  variant?: 'primary' | 'accent' | 'subtle'
  size?: 'sm' | 'md'
  ariaLabel?: string
  labelClassName?: string
  className?: string
}

export function PillCta({
  href,
  restLabel,
  hoverLabel,
  external = false,
  icon,
  showArrow = true,
  variant = 'primary',
  size = 'md',
  ariaLabel,
  labelClassName,
  className,
}: PillCtaProps) {
  const activeHoverLabel = hoverLabel ?? restLabel

  const sizeClass =
    size === 'sm'
      ? 'h-10 px-4 text-sm font-semibold'
      : 'h-12 px-7 text-base font-bold'

  const variantClass =
    variant === 'accent'
      ? 'ledger-pill-cta--accent'
      : variant === 'subtle'
        ? 'ledger-pill-cta--subtle'
        : 'ledger-pill-cta--primary'

  const sharedClass = cn(
    'ledger-pill-cta pressable group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full tracking-tight select-none',
    sizeClass,
    variantClass,
    className
  )

  const content = (
    <>
      <span className="ledger-pill-cta__fill" aria-hidden="true" />
      <span className="ledger-pill-cta__slot relative z-10 inline-flex items-center gap-2 overflow-hidden">
        <span className="ledger-pill-cta__text ledger-pill-cta__text--rest inline-flex items-center gap-2">
          {icon}
          <span className={labelClassName}>{restLabel}</span>
          {showArrow && (
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </span>
        <span
          className="ledger-pill-cta__text ledger-pill-cta__text--hover inline-flex items-center gap-2"
          aria-hidden="true"
        >
          {icon}
          <span className={labelClassName}>{activeHoverLabel}</span>
          {showArrow && (
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </span>
      </span>
    </>
  )

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        className={sharedClass}
      >
        {content}
      </a>
    )
  }

  return (
    <Link href={href} aria-label={ariaLabel} className={sharedClass}>
      {content}
    </Link>
  )
}
