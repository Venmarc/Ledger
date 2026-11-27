'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { ProgressiveHeader } from '@/components/landing/progressive-header'

const HEADER_OFFSET = 80

export function LandingShell({ children }: { children: ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = contentRef.current
    if (!root) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const revealNodes = Array.from(
      root.querySelectorAll<HTMLElement>('.ledger-reveal')
    )

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      for (const el of revealNodes) {
        el.classList.add('is-visible')
      }
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )

    for (const el of revealNodes) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const wrapper = wrapperRef.current
    const content = contentRef.current
    if (!wrapper || !content) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const touchOnly =
      !finePointer ||
      ('ontouchstart' in window && navigator.maxTouchPoints > 0 && !finePointer)

    const scrollToHash = (hash: string, smooth: boolean) => {
      if (!hash || hash === '#') return
      if (hash === '#top') {
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' })
        return
      }
      const target = document.getElementById(hash.slice(1))
      if (!target) return
      const rect = target.getBoundingClientRect()
      const currentScroll = window.scrollY
      const top = Math.max(0, currentScroll + rect.top - HEADER_OFFSET)
      window.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
    }

    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || !href.startsWith('#')) return
      if (href !== '#top' && !document.getElementById(href.slice(1))) return
      event.preventDefault()
      window.history.pushState(null, '', href)
      scrollToHash(href, !reducedMotion)
    }

    document.addEventListener('click', onAnchorClick)

    if (reducedMotion || touchOnly) {
      return () => {
        document.removeEventListener('click', onAnchorClick)
      }
    }

    let currentY = window.scrollY
    let targetY = window.scrollY
    let raf = 0
    let lastNow: number | null = null

    const html = document.documentElement
    const body = document.body
    const prevHtmlScrollBehavior = html.style.scrollBehavior
    html.style.scrollBehavior = 'auto'

    wrapper.style.position = 'fixed'
    wrapper.style.inset = '0'
    wrapper.style.overflow = 'hidden'
    wrapper.style.width = '100%'
    wrapper.style.height = '100%'
    content.style.willChange = 'transform'

    const syncBodyHeight = () => {
      const height = content.scrollHeight
      body.style.height = `${height}px`
    }

    syncBodyHeight()
    const resizeObserver = new ResizeObserver(syncBodyHeight)
    resizeObserver.observe(content)
    window.addEventListener('resize', syncBodyHeight)

    const render = (now: number) => {
      const dt = lastNow === null ? 1 / 60 : Math.min(0.08, (now - lastNow) / 1000)
      lastNow = now
      targetY = window.scrollY
      const diff = targetY - currentY
      if (Math.abs(diff) < 0.25) {
        currentY = targetY
      } else {
        const factor = 1 - Math.exp(-dt * 8.2)
        currentY += diff * factor
      }
      content.style.transform = `translate3d(0, ${-currentY.toFixed(2)}px, 0)`
      raf = window.requestAnimationFrame(render)
    }

    const onWrapperScroll = () => {
      if (wrapper.scrollTop !== 0) wrapper.scrollTop = 0
      if (wrapper.scrollLeft !== 0) wrapper.scrollLeft = 0
    }

    const onHashChange = () => {
      scrollToHash(window.location.hash, true)
    }

    wrapper.addEventListener('scroll', onWrapperScroll, { passive: true })
    window.addEventListener('hashchange', onHashChange)
    raf = window.requestAnimationFrame(render)

    if (window.location.hash) {
      window.requestAnimationFrame(() => scrollToHash(window.location.hash, false))
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      document.removeEventListener('click', onAnchorClick)
      wrapper.removeEventListener('scroll', onWrapperScroll)
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('resize', syncBodyHeight)
      resizeObserver.disconnect()
      html.style.scrollBehavior = prevHtmlScrollBehavior
      body.style.height = ''
      wrapper.style.position = ''
      wrapper.style.inset = ''
      wrapper.style.overflow = ''
      wrapper.style.width = ''
      wrapper.style.height = ''
      content.style.transform = ''
      content.style.willChange = ''
    }
  }, [])

  return (
    <>
      <div className="ledger-film-grain" aria-hidden="true" />
      <ProgressiveHeader />
      <div id="smooth-wrapper" ref={wrapperRef}>
        <div id="smooth-content" ref={contentRef}>
          {children}
        </div>
      </div>
    </>
  )
}
