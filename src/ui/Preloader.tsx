import { useEffect, useState } from 'react'
import { personalInfo } from '../data/data'
import './preloader.css'

const STORAGE_KEY = 'hasLoadedOnce'
const EXIT_START_MS = 1160
const EXIT_DURATION_MS = 560
const [firstName, lastName] = personalInfo.name.split(' ')

function shouldShowPreloader() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return false
  }
}

export default function Preloader() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>(() =>
    shouldShowPreloader() ? 'visible' : 'done',
  )
  const active = phase !== 'done'

  useEffect(() => {
    if (!active) return

    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Ignore storage failures in restricted browsing modes.
    }

    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'

    const exitTimer = window.setTimeout(() => setPhase('exiting'), EXIT_START_MS)
    const doneTimer = window.setTimeout(() => setPhase('done'), EXIT_START_MS + EXIT_DURATION_MS)

    return () => {
      window.clearTimeout(exitTimer)
      window.clearTimeout(doneTimer)
      root.style.overflow = previousOverflow
    }
  }, [active])

  if (!active) return null

  return (
    <div
      className={phase === 'exiting' ? 'preloader exiting' : 'preloader'}
      aria-hidden="true"
      data-lenis-prevent=""
    >
      <div className="preloader-inner">
        <p className="preloader-brand">
          <span>{firstName}</span> <em>{lastName}</em>
        </p>
        <div className="preloader-track">
          <span className="preloader-bar" />
        </div>
      </div>
    </div>
  )
}
