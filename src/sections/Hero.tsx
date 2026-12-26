import { lazy, Suspense } from 'react'
import { ArrowDown } from 'lucide-react'
import { personalInfo } from '../data/data'
import { portalStyle } from '../scene/fallback'
import { Socials } from '../ui/Links'
import './hero.css'

function StaticRing() {
  return <span style={portalStyle} />
}

// A failed chunk request should never take the portfolio offline.
const Scene = lazy(() => import('../scene/Scene').catch(() => ({ default: StaticRing })))
const [firstName, lastName] = personalInfo.name.split(' ')
const roles = personalInfo.tagline.split(' | ')

export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-art" aria-hidden="true">
        <img
          className="landscape"
          width="1672"
          height="941"
          decoding="async"
          src={import.meta.env.BASE_URL + 'dusk.webp'}
          fetchPriority="high"
          alt=""
        />
        <Suspense fallback={<StaticRing />}>
          <Scene />
        </Suspense>
      </div>
      <div className="hero-copy">
        <h1>
          <span>{firstName}</span> <em>{lastName}</em>
        </h1>
        <p className="roles">
          {roles.map((role) => (
            <span key={role}>{role}</span>
          ))}
        </p>
      </div>
      <div className="hero-foot edge">
        <a href="#contact" className="availability">
          Available for opportunities
        </a>
        <a href="#about" className="explore">
          <ArrowDown size={18} aria-hidden="true" /> Scroll to explore
        </a>
        <Socials />
      </div>
    </section>
  )
}
