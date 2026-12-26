import { useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function useScrollSpy(sectionIds: string[], offset = 100) {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? '')

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((el) => el !== null)
    if (!sections.length) return

    let starts: number[] = []
    let maxScroll = 0
    let active: string | undefined
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      const index =
        y >= maxScroll - 1 && y > 0
          ? sections.length - 1
          : starts.findLastIndex((top) => top <= y + offset)
      const id = sections[Math.max(index, 0)].id
      if (active !== id) {
        active = id
        setActiveId(id)
      }
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    // Read layout only when ScrollTrigger recomputes section boundaries.
    const measure = () => {
      starts = sections.map((el) => el.getBoundingClientRect().top + window.scrollY)
      maxScroll = document.documentElement.scrollHeight - window.innerHeight
      update()
    }

    measure()
    ScrollTrigger.addEventListener('refresh', measure)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ScrollTrigger.removeEventListener('refresh', measure)
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [sectionIds, offset])

  return activeId
}
