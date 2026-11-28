'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'

interface PhoneConfig {
  id: 'left' | 'center' | 'right'
  slotClass: string
  darkSrc: string
  lightSrc: string
  alt: string
  sizes: string
  priority?: boolean
}

const PHONES: readonly PhoneConfig[] = [
  {
    id: 'left',
    slotClass: 'ledger-phone-slot--left',
    darkSrc: '/mobile-dark-analytics.png',
    lightSrc: '/mobile-light-analytics.png',
    alt: 'Ledger mobile Analytics screen showing daily Naira category spending bars',
    sizes: '(max-width: 640px) 136px, (max-width: 1024px) 168px, 188px',
  },
  {
    id: 'right',
    slotClass: 'ledger-phone-slot--right',
    darkSrc: '/mobile-dark-budgets.png',
    lightSrc: '/mobile-light-budgets.png',
    alt: 'Ledger mobile Budgets screen showing category spending limits in Naira',
    sizes: '(max-width: 640px) 136px, (max-width: 1024px) 168px, 188px',
  },
  {
    id: 'center',
    slotClass: 'ledger-phone-slot--center',
    darkSrc: '/mobile-dark-dashboard.png',
    lightSrc: '/mobile-light-dashboard.png',
    alt: 'Ledger mobile Dashboard screen showing Naira income, expenses, and balance',
    sizes: '(max-width: 640px) 160px, (max-width: 1024px) 196px, 218px',
    priority: true,
  },
]

export function HeroDashboardPreview() {
  const stageRef = useRef<HTMLDivElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const rig = rigRef.current
    if (!stage || !rig) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches

    if (reducedMotion || !finePointer) {
      rig.style.transform = ''
      return
    }

    let targetRx = 0
    let targetRy = 0
    let curRx = 0
    let curRy = 0
    let raf = 0

    const animate = () => {
      raf = 0
      curRx += (targetRx - curRx) * 0.1
      curRy += (targetRy - curRy) * 0.1
      const settled =
        Math.abs(targetRx - curRx) < 0.015 &&
        Math.abs(targetRy - curRy) < 0.015
      if (settled) {
        curRx = targetRx
        curRy = targetRy
      }
      rig.style.transform = `rotateX(${curRx.toFixed(3)}deg) rotateY(${curRy.toFixed(3)}deg)`
      if (!settled) {
        raf = window.requestAnimationFrame(animate)
      }
    }

    const schedule = () => {
      if (!raf) {
        raf = window.requestAnimationFrame(animate)
      }
    }

    const onMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1)
      )
      const ny = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1)
      )
      targetRy = nx * 7.5
      targetRx = -ny * 5.2
      schedule()
    }

    const onLeave = () => {
      targetRx = 0
      targetRy = 0
      schedule()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave, {
      passive: true,
    })

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      rig.style.transform = ''
    }
  }, [])

  return (
    <div
      ref={stageRef}
      className="ledger-phone-fan-stage relative mx-auto flex w-full max-w-[540px] items-center justify-center py-4 sm:py-6"
    >
      <div
        ref={rigRef}
        className="ledger-phone-fan-rig relative flex h-[368px] w-full items-center justify-center sm:h-[446px] lg:h-[504px]"
      >
        {PHONES.map((phone) => (
          <div
            key={phone.id}
            className={`ledger-phone-slot ${phone.slotClass}`}
          >
            <div className="ledger-phone-slab">
              <div className="ledger-phone-backplate" aria-hidden="true" />
              <div className="ledger-phone-body">
                <div className="ledger-phone-rim" aria-hidden="true" />
                <div className="ledger-phone-screen relative aspect-[750/1624] w-full overflow-hidden">
                  <Image
                    src={phone.darkSrc}
                    alt={phone.alt}
                    fill
                    priority={phone.priority}
                    sizes={phone.sizes}
                    className="ledger-theme-img-dark object-cover object-top"
                  />
                  <Image
                    src={phone.lightSrc}
                    alt={phone.alt}
                    fill
                    priority={phone.priority}
                    sizes={phone.sizes}
                    className="ledger-theme-img-light object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
