import type Lenis from 'lenis'
import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from './gsap'
import 'lenis/dist/lenis.css'

const DESKTOP_MOTION = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

const scrollKeys = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

function isDiscreteWheel(event: Event) {
  return (
    event instanceof WheelEvent &&
    event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL &&
    !event.deltaX &&
    !event.shiftKey &&
    !event.ctrlKey &&
    !event.metaKey
  )
}

function getAnchorTarget(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return

  const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
  return document.getElementById(link.hash.slice(1))
}

export default function useSmoothScroll(blocking: boolean) {
  const blockingRef = useRef(blocking)
  const pendingFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    blockingRef.current = blocking
    if (blocking || !pendingFocusRef.current) return
    const target = pendingFocusRef.current
    pendingFocusRef.current = null
    target.focus({ preventScroll: true })
  }, [blocking])

  useGSAP(() => {
    const events = new AbortController()
    const { signal } = events
    const media = gsap.matchMedia()
    let lenis: Lenis | undefined

    media.add(DESKTOP_MOTION, () => {
      let disposed = false
      const resize = () => lenis?.resize()

      async function initialize() {
        // If the optional chunk fails, anchor navigation still uses native scrolling.
        const module = await import('lenis').catch(() => null)
        if (!module || disposed) return

        lenis = new module.default({
          autoRaf: true,
          autoResize: false,
          lerp: 0.14,
          virtualScroll: ({ event }) => {
            if (blockingRef.current) return false
            // Pixel deltas can already carry OS momentum. Only smooth discrete wheel steps.
            if (isDiscreteWheel(event)) return true
            if (lenis?.isScrolling === 'smooth') lenis.reset()
            return false
          },
        })
        lenis.on('scroll', ScrollTrigger.update)
        ScrollTrigger.addEventListener('refresh', resize)
      }

      void initialize()
      return () => {
        disposed = true
        ScrollTrigger.removeEventListener('refresh', resize)
        lenis?.destroy()
        lenis = undefined
      }
    })

    // A forced refresh temporarily resets scrollTop and cancels native smooth scrolling in WebKit.
    const layout = new ResizeObserver(() => ScrollTrigger.refresh(true))
    layout.observe(document.body)

    window.addEventListener('keydown', (event) => {
      if (lenis?.isScrolling === 'smooth' && scrollKeys.has(event.key)) lenis.reset()
    }, { signal })

    function navigate(target: HTMLElement, animate = false) {
      if (blockingRef.current) {
        // Defer focus until inert is removed, otherwise the browser ignores focus().
        pendingFocusRef.current = target
      } else {
        target.focus({ preventScroll: true })
      }

      if (animate && lenis) {
        const screens = Math.abs(target.getBoundingClientRect().top) / window.innerHeight
        const duration = gsap.utils.clamp(0.5, 1.35, 0.48 + 0.26 * Math.sqrt(screens))
        lenis.scrollTo(target, { duration, easing: gsap.parseEase('sine.inOut') })
      } else {
        const smooth = animate && window.matchMedia('(prefers-reduced-motion: no-preference)').matches
        target.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' })
        lenis?.reset()
      }
    }

    function followAnchor(event: MouseEvent) {
      const target = getAnchorTarget(event)
      if (!target) return
      event.preventDefault()
      const hash = '#' + target.id
      if (location.hash !== hash) history.pushState(null, '', hash)
      navigate(target, true)
    }

    document.addEventListener('click', followAnchor, { signal })

    const restore = () => {
      const id = location.hash.slice(1) || (window.scrollY === 0 ? 'home' : '')
      const target = document.getElementById(id)
      if (target) navigate(target)
    }
    // Stop inertia before the browser restores an entry with no fragment.
    window.addEventListener('popstate', () => lenis?.reset(), { signal })
    window.addEventListener('hashchange', restore, { signal })
    const initialHash = location.hash
    document.fonts.ready.then(() => {
      if (signal.aborted) return
      ScrollTrigger.refresh()
      if (initialHash && location.hash === initialHash) restore()
    })

    return () => {
      events.abort()
      layout.disconnect()
      media.revert()
    }
  })
}
