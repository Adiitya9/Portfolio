import { useEffect, useState } from 'react'

const STORAGE_KEY = 'hasLoadedOnce'
const EXIT_START_MS = 1160
const EXIT_DURATION_MS = 560
export type PreloaderPhase = 'visible' | 'exiting' | 'done'

function initialPhase(): PreloaderPhase {
  if (typeof window === 'undefined') return 'done'
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done'
  if (window.location.hash && window.location.hash !== '#home') return 'done'
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) ? 'done' : 'visible'
  } catch {
    return 'done'
  }
}

export function usePreloader() {
  const [phase, setPhase] = useState(initialPhase)
  const active = phase !== 'done'

  useEffect(() => {
    if (!active) return
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Storage can be read-only in private browsing.
    }

    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    const finish = () => setPhase('done')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    motion.addEventListener('change', finish)
    const exitTimer = window.setTimeout(() => setPhase('exiting'), EXIT_START_MS)
    const doneTimer = window.setTimeout(finish, EXIT_START_MS + EXIT_DURATION_MS)

    return () => {
      motion.removeEventListener('change', finish)
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
      root.style.overflow = previousOverflow
    }
  }, [active])

  return phase
}
