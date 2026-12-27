import { useEffect, useState } from 'react'
import { ScrollTrigger } from '../motion/gsap'

export function useScrollSpy(sectionIds: string[]) {
  const [navigation, setNavigation] = useState({ active: sectionIds[0], compact: false })

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((el) => el !== null)
    if (!sections.length) return

    let starts: number[] = []
    let pageHeight = 0
    let active: string | undefined
    let compact = false
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      const height = window.innerHeight
      const threshold = Math.max(100, Math.min(260, height * 0.35))
      const index =
        y + height >= pageHeight - 1 && y > 0
          ? sections.length - 1
          : starts.findLastIndex((top) => top <= y + threshold)
      const id = sections[Math.max(index, 0)].id
      if (active === id && compact === (y > 45)) return
      active = id
      compact = y > 45
      setNavigation({ active, compact })
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const measure = () => {
      const y = window.scrollY
      starts = sections.map((el) => el.getBoundingClientRect().top + y)
      pageHeight = document.documentElement.scrollHeight
      schedule()
    }

    measure()
    ScrollTrigger.addEventListener('refresh', measure)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      ScrollTrigger.removeEventListener('refresh', measure)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [sectionIds])

  return navigation
}
