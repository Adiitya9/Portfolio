import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { firstName, lastName, personalInfo } from '../content/profile'
import Artwork from '../ui/Artwork'
import { Socials } from '../ui/Links'
import './hero.css'

function StaticRing() {
  return <span className="hero-portal" aria-hidden="true" />
}

const Scene = lazy(() => import('../scene/Scene').catch(() => ({ default: StaticRing })))

export default function Hero() {
  const hero = useRef<HTMLElement>(null)
  const [loadScene, setLoadScene] = useState(() => !location.hash || location.hash === '#home')

  useEffect(() => {
    if (loadScene) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setLoadScene(true)
    }, { rootMargin: '400px 0px' })
    // The browser may still be at scrollY=0 before fonts settle and the hash is restored.
    let active = true
    document.fonts.ready.then(() => {
      if (active && hero.current) observer.observe(hero.current)
    })
    return () => {
      active = false
      observer.disconnect()
    }
  }, [loadScene])

  return (
    <section ref={hero} id="home" className="hero" tabIndex={-1} aria-labelledby="home-title">
      <div className="hero-art" aria-hidden="true">
        <Artwork className="landscape" file="dusk.webp" width={1672} height={941} priority />
        <Suspense fallback={<StaticRing />}>
          {loadScene ? <Scene /> : <StaticRing />}
        </Suspense>
      </div>
      <div className="hero-copy">
        <h1 id="home-title">
          <span>{firstName}</span> <em>{lastName}</em>
        </h1>
        <p className="roles">
          {personalInfo.roles.map((role) => (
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
