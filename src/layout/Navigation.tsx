import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { navLinks } from '../content/navigation'
import { useScrollSpy } from '../hooks/useScrollSpy'
import './navigation.css'

const ids = navLinks.map(({ href }) => href.slice(1))

export default function Navigation() {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const { active, compact } = useScrollSpy(ids)

  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const { signal } = controller
    const close = () => setOpen(false)
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) close()
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      close()
      toggle.current?.focus({ preventScroll: true })
    }

    // WebKit can leave focus outside the header after a tap.
    document.addEventListener('keydown', closeOnEscape, { signal })
    document.addEventListener('pointerdown', closeOutside, { signal })
    document.addEventListener('focusin', closeOutside, { signal })
    matchMedia('(min-width: 961px)').addEventListener('change', close, { signal })
    return () => controller.abort()
  }, [open])

  return (
    <header ref={header} className={`masthead${compact || open ? ' solid' : ''}`}>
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
          type="button"
          className="toggle"
          ref={toggle}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="links"
          onClick={() => setOpen((current) => !current)}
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
