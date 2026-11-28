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

export function AntigravitySwarmBg() {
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

    const onMove = (e: PointerEvent) => {
      if (!inView) return
      const r = host.getBoundingClientRect()
      if (!r.width || !r.height) return
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1)
      if (nx < -1.15 || nx > 1.15 || ny < -1.15 || ny > 1.15) {
        swarm.clearPointer()
        return
      }
      swarm.setPointer(nx, ny)
    }

    const onClear = () => swarm.clearPointer()
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches

    if (fine) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onClear, {
        passive: true,
      })
    } else {
      window.addEventListener('pointerdown', onMove, { passive: true })
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerup', onClear, { passive: true })
      window.addEventListener('pointercancel', onClear, { passive: true })
    }

    return () => {
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onClear)
      window.removeEventListener('pointerdown', onMove)
      window.removeEventListener('pointerup', onClear)
      window.removeEventListener('pointercancel', onClear)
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
