'use client'

import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/components/theme-provider'
import { ParticleSwarm } from '@/lib/particle-swarm/engine'

const SWARM_PALETTES: Record<'dark' | 'light', [string, string, string]> = {
  dark: ['#38BDF8', '#60A5FA', '#F97316'],
  light: ['#0284C7', '#EA580C', '#F59E0B'],
}

const SWARM_ALPHA: Record<'dark' | 'light', number> = {
  dark: 0.72,
  light: 0.64,
}

const TAP_SLOP_PX = 12
const TOUCH_LINGER_MS = 2200

export function SwarmBg() {
  const { theme } = useTheme()
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const hostRef = useRef<HTMLDivElement | null>(null)
  const swarmRef = useRef<ParticleSwarm | null>(null)
  const themeRef = useRef(theme)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    themeRef.current = theme
    swarmRef.current?.setTheme(
      theme,
      SWARM_PALETTES[theme],
      SWARM_ALPHA[theme]
    )
  }, [theme])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const wrapper = wrapperRef.current
    const host = hostRef.current
    if (!wrapper || !host) return

    const currentTheme = themeRef.current
    let swarm: ParticleSwarm
    try {
      swarm = new ParticleSwarm(host, {
        theme: currentTheme,
        density: 220,
        particlesScale: 0.46,
        meshScale: 5,
        colors: SWARM_PALETTES[currentTheme],
        alpha: SWARM_ALPHA[currentTheme],
      })
    } catch {
      return
    }

    swarmRef.current = swarm
    let inView = true
    let touchStart: { x: number; y: number } | null = null
    let touchDragged = false
    let touchTimer: number | null = null

    const clearTouchTimer = () => {
      if (touchTimer !== null) {
        window.clearTimeout(touchTimer)
        touchTimer = null
      }
    }

    const syncRunning = () => {
      if (reducedMotion) {
        swarm.stop()
        swarm.renderStill()
        return
      }
      if (inView && !document.hidden) {
        swarm.start()
      } else {
        swarm.stop()
      }
    }

    syncRunning()

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting)
        syncRunning()
      },
      { threshold: 0 }
    )
    io.observe(wrapper)

    const ro = new ResizeObserver(() => swarm.resize())
    ro.observe(host)

    const onVisibility = () => syncRunning()
    document.addEventListener('visibilitychange', onVisibility)

    const setFromClient = (clientX: number, clientY: number) => {
      if (!inView) return
      const r = host.getBoundingClientRect()
      if (!r.width || !r.height) return
      const nx = ((clientX - r.left) / r.width) * 2 - 1
      const ny = -(((clientY - r.top) / r.height) * 2 - 1)
      if (nx < -1.15 || nx > 1.15 || ny < -1.15 || ny > 1.15) {
        swarm.clearPointer()
        return
      }
      swarm.setPointer(nx, ny)
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      clearTouchTimer()
      touchStart = { x: e.clientX, y: e.clientY }
      touchDragged = false
      setFromClient(e.clientX, e.clientY)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        setFromClient(e.clientX, e.clientY)
        return
      }
      if (!touchStart || touchDragged) return
      if (
        Math.hypot(e.clientX - touchStart.x, e.clientY - touchStart.y) >
        TAP_SLOP_PX
      ) {
        touchDragged = true
        clearTouchTimer()
        swarm.clearPointer()
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      if (!touchDragged && touchStart) {
        setFromClient(e.clientX, e.clientY)
        clearTouchTimer()
        touchTimer = window.setTimeout(() => {
          touchTimer = null
          swarm.clearPointer()
        }, TOUCH_LINGER_MS)
      }
      touchStart = null
    }

    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      touchDragged = true
      touchStart = null
      clearTouchTimer()
      swarm.clearPointer()
    }

    const onMouseLeave = () => {
      clearTouchTimer()
      swarm.clearPointer()
    }

    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    window.addEventListener('pointercancel', onPointerCancel, { passive: true })
    document.documentElement.addEventListener('pointerleave', onMouseLeave, {
      passive: true,
    })

    return () => {
      clearTouchTimer()
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
      document.documentElement.removeEventListener('pointerleave', onMouseLeave)
      swarm.dispose()
      swarmRef.current = null
    }
  }, [reducedMotion])

  return (
    <div
      ref={wrapperRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            theme === 'light'
              ? 'radial-gradient(62% 48% at 50% 44%, rgba(2,132,199,0.06), rgba(234,88,12,0.03) 48%, transparent 72%)'
              : 'radial-gradient(62% 48% at 50% 44%, rgba(56,189,248,0.06), rgba(249,115,22,0.025) 48%, transparent 72%)',
        }}
      />
      <div ref={hostRef} className="pointer-events-none absolute inset-0" />
    </div>
  )
}
