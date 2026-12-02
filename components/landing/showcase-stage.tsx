'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import { useTheme } from '@/components/theme-provider'
import {
  LANTERN_PRESET,
  mountLedgerGradient,
  type MountedLedgerGradient,
} from '@/lib/gradient-engine/webgl-gradient'

const STAGE_FRAME_STYLE = {
  '--r-outer': '20px',
  '--r-border': '1px',
  '--r-pad': '4px',
  '--r-own': '14px',
} as CSSProperties

export function ShowcaseStage() {
  const { theme } = useTheme()
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const darkVideoRef = useRef<HTMLVideoElement>(null)
  const lightVideoRef = useRef<HTMLVideoElement>(null)
  const gradientRef = useRef<MountedLedgerGradient | null>(null)
  const themeRef = useRef(theme)
  const [inView, setInView] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    themeRef.current = theme
    gradientRef.current?.setParams(
      theme === 'light' ? LANTERN_PRESET.light : LANTERN_PRESET.dark
    )
  }, [theme])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const handle = mountLedgerGradient(
      canvas,
      themeRef.current === 'light' ? LANTERN_PRESET.light : LANTERN_PRESET.dark
    )
    gradientRef.current = handle
    return () => {
      handle.unmount()
      gradientRef.current = null
    }
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting))
      },
      { threshold: 0.15 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const darkVideo = darkVideoRef.current
    const lightVideo = lightVideoRef.current
    if (!darkVideo || !lightVideo) return

    if (reducedMotion || !inView) {
      darkVideo.pause()
      lightVideo.pause()
      return
    }

    const active = theme === 'light' ? lightVideo : darkVideo
    const inactive = theme === 'light' ? darkVideo : lightVideo
    inactive.pause()
    void active.play().catch(() => {})
  }, [inView, reducedMotion, theme])

  return (
    <section
      id="showcase"
      ref={sectionRef}
      aria-label="Live Ledger tablet recording logging an ₦11,000 transaction"
      className="relative w-full border-y border-border/50 bg-bg-band"
    >
      <div className="ledger-reveal mx-auto w-full max-w-[1100px] px-5 py-16 md:px-10 md:py-24">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange">
            10-Second Logging
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-text-primary md:text-4xl">
            Log it before you pocket your phone.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-text-secondary">
            Tap plus, drop in the Naira amount, pick a category, and save. Your
            balance and monthly limits stay current without end-of-week
            catch-up.
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-border bg-bg-surface p-3.5 shadow-elevated sm:p-6 md:p-9">
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg-base/20 via-transparent to-bg-base/30"
          />

          <div
            style={STAGE_FRAME_STYLE}
            className="ledger-concentric-shell relative z-10 mx-auto w-full max-w-[880px] border-border-strong bg-bg-elevated/90 shadow-elevated backdrop-blur-md"
          >
            <div className="ledger-concentric-inner relative aspect-[3/2] w-full overflow-hidden bg-bg-base">
              {reducedMotion ? (
                <>
                  <Image
                    src="/showcase-dark-poster.png"
                    alt="Ledger tablet dashboard in dark mode"
                    fill
                    sizes="(max-width: 768px) 100vw, 880px"
                    className="ledger-theme-img-dark object-cover"
                  />
                  <Image
                    src="/showcase-light-poster.png"
                    alt="Ledger tablet dashboard in light mode"
                    fill
                    sizes="(max-width: 768px) 100vw, 880px"
                    className="ledger-theme-img-light object-cover"
                  />
                </>
              ) : (
                <>
                  <video
                    ref={darkVideoRef}
                    poster="/showcase-dark-poster.png"
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="Ledger tablet dark-mode recording: opening Quick Add, logging an ₦11,000 Gift from Chinenye, and seeing Dashboard totals update"
                    className="ledger-theme-img-dark absolute inset-0 h-full w-full object-cover"
                  >
                    <source src="/showcase-dark.mp4" type="video/mp4" />
                    <source src="/showcase-dark.webm" type="video/webm" />
                  </video>
                  <video
                    ref={lightVideoRef}
                    poster="/showcase-light-poster.png"
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="Ledger tablet light-mode recording: opening Quick Add, logging an ₦11,000 Gift from Chinenye, and seeing Dashboard totals update"
                    className="ledger-theme-img-light absolute inset-0 h-full w-full object-cover"
                  >
                    <source src="/showcase-light.mp4" type="video/mp4" />
                    <source src="/showcase-light.webm" type="video/webm" />
                  </video>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
