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
    darkSrc: '/mobile-dark-transactions.png',
    lightSrc: '/mobile-light-transactions.png',
    alt: 'Ledger mobile Transactions screen showing categorized Naira income and expense history',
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

const INTRO_DELAY_MS = 90
const INTRO_DURATION_MS = 680
const SCROLL_KEYS = new Set([
  ' ',
  'PageDown',
  'PageUp',
  'ArrowDown',
  'ArrowUp',
  'Home',
  'End',
])

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t)
}

export function HeroDashboardPreview() {
  const stageRef = useRef<HTMLDivElement>(null)
  const rigRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const rig = rigRef.current
    if (!stage || !rig) return

    const heroSection = stage.closest('section') ?? stage
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches

    if (reducedMotion) {
      stage.style.setProperty('--fan-open', '1')
      rig.style.transform = ''
      return
    }

    const computeScrollTarget = (): number => {
      const rect = heroSection.getBoundingClientRect()
      const heroH = Math.max(rect.height || window.innerHeight || 800, 420)
      const scrolledPast = Math.max(0, -rect.top)
      const startOffset = 28
      const endOffset = heroH * 0.48
      const raw = clamp01(
        (scrolledPast - startOffset) / Math.max(1, endOffset - startOffset)
      )
      return 1 - smoothstep(raw)
    }

    const hasSectionHash =
      Boolean(window.location.hash) && window.location.hash !== '#top'
    const skipIntro = window.scrollY > 16 || hasSectionHash

    let introActive = !skipIntro
    let locked = false
    let currentOpen = skipIntro ? computeScrollTarget() : 0
    let targetOpen = currentOpen
    let targetRx = 0
    let targetRy = 0
    let curRx = 0
    let curRy = 0
    let raf = 0
    let lastNow: number | null = null
    let lastScrollActivity = performance.now()
    let prevHeroTop = heroSection.getBoundingClientRect().top
    let safetyTimer: number | null = null
    const introStart = performance.now()

    stage.style.setProperty('--fan-open', currentOpen.toFixed(4))

    const preventScrollEvent = (event: Event) => {
      if (!locked) return
      event.preventDefault()
    }

    const preventScrollKey = (event: KeyboardEvent) => {
      if (!locked || !SCROLL_KEYS.has(event.key)) return
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      event.preventDefault()
    }

    const pinTopWhileLocked = () => {
      if (locked && window.scrollY !== 0) {
        window.scrollTo(0, 0)
      }
    }

    const unlockScroll = () => {
      if (!locked) return
      locked = false
      if (safetyTimer !== null) {
        window.clearTimeout(safetyTimer)
        safetyTimer = null
      }
      window.removeEventListener('wheel', preventScrollEvent)
      window.removeEventListener('touchmove', preventScrollEvent)
      window.removeEventListener('keydown', preventScrollKey)
      window.removeEventListener('scroll', pinTopWhileLocked)
    }

    const lockScroll = () => {
      if (locked) return
      locked = true
      window.scrollTo(0, 0)
      window.addEventListener('wheel', preventScrollEvent, { passive: false })
      window.addEventListener('touchmove', preventScrollEvent, {
        passive: false,
      })
      window.addEventListener('keydown', preventScrollKey, { passive: false })
      window.addEventListener('scroll', pinTopWhileLocked, { passive: true })
      safetyTimer = window.setTimeout(() => {
        introActive = false
        currentOpen = 1
        targetOpen = 1
        stage.style.setProperty('--fan-open', '1')
        unlockScroll()
      }, INTRO_DELAY_MS + INTRO_DURATION_MS + 140)
    }

    if (introActive) {
      lockScroll()
    }

    const animate = (now: number) => {
      raf = 0
      const dt =
        lastNow === null ? 1 / 60 : Math.min(0.08, (now - lastNow) / 1000)
      lastNow = now

      let needsMore = false

      if (introActive) {
        const elapsed = now - introStart - INTRO_DELAY_MS
        if (elapsed <= 0) {
          currentOpen = 0
          needsMore = true
        } else {
          const t = clamp01(elapsed / INTRO_DURATION_MS)
          currentOpen = 1 - Math.pow(1 - t, 3)
          if (t >= 1) {
            currentOpen = 1
            targetOpen = 1
            introActive = false
            unlockScroll()
          } else {
            needsMore = true
          }
        }
        stage.style.setProperty('--fan-open', currentOpen.toFixed(4))
      } else {
        const heroTop = heroSection.getBoundingClientRect().top
        const heroMoving = Math.abs(heroTop - prevHeroTop) > 0.25
        prevHeroTop = heroTop

        targetOpen = computeScrollTarget()
        const diff = targetOpen - currentOpen
        if (Math.abs(diff) < 0.002) {
          currentOpen = targetOpen
        } else {
          const factor = 1 - Math.exp(-dt * 14)
          currentOpen += diff * factor
          needsMore = true
        }
        stage.style.setProperty('--fan-open', currentOpen.toFixed(4))

        if (heroMoving || now - lastScrollActivity < 900) {
          needsMore = true
        }
      }

      if (finePointer) {
        const tiltScale = 0.2 + 0.8 * currentOpen
        const goalRx = targetRx * tiltScale
        const goalRy = targetRy * tiltScale
        curRx += (goalRx - curRx) * 0.1
        curRy += (goalRy - curRy) * 0.1
        const tiltSettled =
          Math.abs(goalRx - curRx) < 0.015 &&
          Math.abs(goalRy - curRy) < 0.015
        if (tiltSettled) {
          curRx = goalRx
          curRy = goalRy
        } else {
          needsMore = true
        }
        rig.style.transform = `rotateX(${curRx.toFixed(3)}deg) rotateY(${curRy.toFixed(3)}deg)`
      }

      if (needsMore) {
        raf = window.requestAnimationFrame(animate)
      } else {
        lastNow = null
      }
    }

    const schedule = () => {
      if (!raf) {
        lastNow = null
        raf = window.requestAnimationFrame(animate)
      }
    }

    const onScrollActivity = () => {
      if (locked) return
      lastScrollActivity = performance.now()
      schedule()
    }

    const onMove = (event: PointerEvent) => {
      if (!finePointer) return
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
      if (!finePointer) return
      targetRx = 0
      targetRy = 0
      schedule()
    }

    window.addEventListener('scroll', onScrollActivity, { passive: true })
    window.addEventListener('resize', onScrollActivity, { passive: true })
    if (finePointer) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onLeave, {
        passive: true,
      })
    }

    if (introActive) {
      schedule()
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      unlockScroll()
      window.removeEventListener('scroll', onScrollActivity)
      window.removeEventListener('resize', onScrollActivity)
      if (finePointer) {
        window.removeEventListener('pointermove', onMove)
        document.documentElement.removeEventListener('pointerleave', onLeave)
      }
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
