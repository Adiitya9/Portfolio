import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type Lenis from 'lenis'
import 'lenis/dist/lenis.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export default function useSmoothScroll() {
  useGSAP(() => {
    const events = new AbortController()
    const { signal } = events
    const media = gsap.matchMedia()
    let lenis: Lenis | undefined

    media.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      let active = true
      let dispose: (() => void) | undefined
      // Touch devices use native scrolling and never fetch this module.
      import('lenis').then(
        ({ default: SmoothScroll }) => {
          if (!active) return
          const instance = new SmoothScroll({
            autoRaf: false,
            autoResize: false,
            lerp: 0.11,
            syncTouch: false,
          })
          lenis = instance
          const tick = (seconds: number) => instance.raf(seconds * 1000)
          const resize = () => instance.resize()
          instance.on('scroll', ScrollTrigger.update)
          // Update the scroll position before GSAP renders timelines and the sky.
          gsap.ticker.add(tick, false, true)
          ScrollTrigger.addEventListener('refresh', resize)
          dispose = () => {
            gsap.ticker.remove(tick)
            ScrollTrigger.removeEventListener('refresh', resize)
            instance.destroy()
            lenis = undefined
          }
        },
        () => {
          /* Anchor navigation still uses native scrolling offline. */
        },
      )
      return () => {
        active = false
        dispose?.()
      }
    })

    // Coalesce layout changes before Lenis and the navigation measure the page.
    // On touch devices, ignore height-only shifts caused by collapsing browser toolbars.
    const coarse = window.matchMedia('(pointer: coarse)').matches
    let frame = 0
    let lastWidth = document.body.clientWidth
    let lastHeight = document.body.scrollHeight
    const refresh = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    const layout = new ResizeObserver(() => {
      const nextWidth = document.body.clientWidth
      const nextHeight = document.body.scrollHeight
      const widthChanged = nextWidth !== lastWidth
      const heightChanged = nextHeight !== lastHeight
      if (!widthChanged && (!heightChanged || coarse)) return
      lastWidth = nextWidth
      lastHeight = nextHeight
      refresh()
    })
    layout.observe(document.body)
    document.addEventListener('toggle', refresh, { capture: true, signal })

    function navigate(target: HTMLElement, animate = false) {
      if (!target.hasAttribute('tabindex')) {
        target.tabIndex = -1
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true, signal })
      }
      target.focus({ preventScroll: true })

      // Both paths use the document's scroll-padding for the fixed header.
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

    document.addEventListener(
      'click',
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          event.shiftKey ||
          !(event.target instanceof Element)
        )
          return
        const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
        if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
        const target = document.getElementById(link.hash.slice(1))
        if (!target) return
        event.preventDefault()
        if (location.hash !== link.hash) history.pushState(null, '', link.hash)
        navigate(target, true)
      },
      { signal },
    )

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
      refresh()
      if (initialHash && location.hash === initialHash) restore()
    })

    return () => {
      events.abort()
      layout.disconnect()
      cancelAnimationFrame(frame)
      media.revert()
    }
  })
}
