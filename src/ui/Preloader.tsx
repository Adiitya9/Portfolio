import { firstName, lastName } from '../content/profile'
import type { PreloaderPhase } from './preloaderState'
import './preloader.css'

export default function Preloader({ phase }: { phase: PreloaderPhase }) {
  if (phase === 'done') return null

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
