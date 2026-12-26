import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { navLinks } from '../data/data'
import { useScrollSpy } from '../hooks/useScrollSpy'
import './navigation.css'

const ids = navLinks.map(({ href }) => href.slice(1))

export default function Navigation() {
  const [open, setOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const active = useScrollSpy(ids)
  useEffect(() => {
    let previous: boolean | undefined
    let frame = 0
    const update = () => {
      frame = 0
      const next = window.scrollY > 45
      if (previous === next) return
      previous = next
      setCompact(next)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    const desktop = matchMedia('(min-width:961px)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open])

  return (
    <header
      ref={header}
      className={`masthead${compact || open ? ' solid' : ''}`}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <a href="#about" className="skip">
        Skip to profile
      </a>
      <nav aria-label="Main" className="edge">
        <a
          className="mark"
          href="#home"
          aria-current={active === 'home' ? 'location' : undefined}
          aria-label="Aditya Anant, home"
          onClick={() => setOpen(false)}
        >
          <svg width="51" viewBox="0 0 56 42" fill="currentColor" aria-hidden="true">
            <path d="M0 41h3L19 8l15 33h8L23 0h-3zm14 0h3L33 8l15 33h8L37 0h-3z" />
          </svg>
        </a>
        <button
          className="toggle"
          ref={toggle}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div id="links" className={open ? 'links expanded' : 'links'} data-lenis-prevent="">
          {navLinks.slice(1, -1).map(({ label, href }) => (
            <a
              key={href}
              href={href}
              aria-current={active === href.slice(1) ? 'location' : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </div>
        <a
          className="talk"
          href="#contact"
          aria-current={active === 'contact' ? 'location' : undefined}
          onClick={() => setOpen(false)}
        >
          Let’s talk <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </nav>
    </header>
  )
}
