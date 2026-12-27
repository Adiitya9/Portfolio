import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { MathUtils, Vector2, WebGLRenderer } from 'three'
import { createSky } from './celestial'

function getRenderer(canvas: HTMLCanvasElement) {
  try {
    const context = canvas.getContext('webgl2', {
      alpha: true,
      depth: false,
      powerPreference: 'low-power',
    })
    if (context) return new WebGLRenderer({ canvas, context, alpha: true })
  } catch {
    // Some browsers expose WebGL2 but block context creation.
  }
}

export default function Scene() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fallbackRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const fallback = fallbackRef.current!
    const art = canvas.parentElement!
    const renderer = getRenderer(canvas)
    if (!renderer) return

    const sky = createSky()
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const pointer = new Vector2()
    let pendingPoint: PointerEvent | undefined
    let visible = false
    let releaseTimer: number | undefined
    let bufferWidth = 0
    let bufferHeight = 0
    let bufferRatio = 0
    let lost = false
    let lastJourney = 0
    let previous = 0

    const draw = (seconds: number) => {
      const now = seconds * 1000
      const journey = motion.matches ? 0 : Number(art.style.getPropertyValue('--journey')) || 0
      // Keep the ring locked to the landscape during scroll, then ease GPU load at rest.
      const fps = coarse && journey === lastJourney ? 30 : 60
      if (previous && now - previous < 1000 / fps - 1) return
      lastJourney = journey
      const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 0
      previous = now
      if (pendingPoint) {
        const rect = canvas.getBoundingClientRect()
        if (rect.width && rect.height) {
          pointer.set(
            (pendingPoint.clientX - rect.left) / rect.width - 0.5,
            0.5 - (pendingPoint.clientY - rect.top) / rect.height,
          )
        }
        pendingPoint = undefined
      }
      sky.update(delta, MathUtils.clamp(journey, 0, 1), pointer)
      renderer.render(sky.scene, sky.camera)
      if (!fallback.hidden) fallback.hidden = true
    }

    // Keep shaders and geometry ready, but don't hold a viewport-sized surface
    // while the reader is further down the page or in another tab.
    const release = () => {
      if (bufferWidth && !lost) renderer.setDrawingBufferSize(1, 1, 1)
      bufferWidth = bufferHeight = bufferRatio = 0
      fallback.hidden = false
    }

    const refresh = () => {
      gsap.ticker.remove(draw)
      clearTimeout(releaseTimer)
      previous = 0
      if (!visible || document.hidden || lost) {
        pendingPoint = undefined
        // A short reversal at the section boundary shouldn't reallocate the canvas.
        if (document.hidden || lost) release()
        else releaseTimer = window.setTimeout(release, 450)
        return
      }

      const { clientWidth: width, clientHeight: height } = canvas
      if (!width || !height) return
      const maxPixels = coarse ? 1200000 : 3200000
      const ratio = Math.min(
        window.devicePixelRatio,
        coarse ? 1.25 : 2,
        Math.sqrt(maxPixels / (width * height)),
      )
      if (width !== bufferWidth || height !== bufferHeight || ratio !== bufferRatio) {
        renderer.setDrawingBufferSize(width, height, ratio)
        sky.resize(width, height, ratio)
        bufferWidth = width
        bufferHeight = height
        bufferRatio = ratio
      }

      // Draw immediately on return, even when reduced motion disables the ticker.
      draw(gsap.ticker.time)
      if (!motion.matches) gsap.ticker.add(draw)
    }

    function point(event: PointerEvent) {
      if (!visible || motion.matches || event.pointerType !== 'mouse') return
      pendingPoint = event
    }

    function resetPointer() {
      pendingPoint = undefined
      pointer.set(0, 0)
    }

    function contextChange(event: Event) {
      lost = event.type === 'webglcontextlost'
      refresh()
    }

    const size = new ResizeObserver(refresh)
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0
      refresh()
    }, { threshold: 0.001 })
    size.observe(canvas)
    // The translated canvas extends beyond the clipped hero as it scrolls away.
    viewport.observe(art.parentElement!)
    motion.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pointermove', point, { passive: true })
    document.addEventListener('pointerleave', resetPointer)
    canvas.addEventListener('webglcontextlost', contextChange)
    canvas.addEventListener('webglcontextrestored', contextChange)

    return () => {
      gsap.ticker.remove(draw)
      clearTimeout(releaseTimer)
      size.disconnect()
      viewport.disconnect()
      motion.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pointermove', point)
      document.removeEventListener('pointerleave', resetPointer)
      canvas.removeEventListener('webglcontextlost', contextChange)
      canvas.removeEventListener('webglcontextrestored', contextChange)
      sky.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <>
      <span ref={fallbackRef} className="hero-portal" aria-hidden="true" />
      <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
    </>
  )
}
