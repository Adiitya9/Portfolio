import { gsap, useGSAP } from './gsap'

function heroEntrance() {
  if (window.scrollY !== 0 || (location.hash && location.hash !== '#home')) return
  gsap
    .timeline({ defaults: { ease: 'power3.out', opacity: 0 } })
    .from('.hero h1 > *', { yPercent: 22, duration: 0.72, stagger: 0.08 })
    .from('.roles', { y: 14, duration: 0.6 }, 0.18)
    .from('.hero-foot', { y: 10, duration: 0.5 }, 0.34)
}

function hero(mobile: boolean) {
  // Limit texture scaling once the hiker leaves the frame.
  const hikerExitScale = 1.7
  const journey = gsap.parseEase('sine.out')
  const maxScale = mobile ? 1.95 : 2.8
  const zoom = (progress: number) => {
    const scale = 1 / (1 - 0.98 * journey(progress) ** 2)
    const range = maxScale - hikerExitScale
    const eased = scale <= hikerExitScale
      ? scale
      : hikerExitScale + range * Math.tanh((scale - hikerExitScale) / range)
    return (eased - 1) / (maxScale - 1)
  }

  const timeline = gsap
    .timeline({
      defaults: { duration: 1, ease: 'none', force3D: true },
      scrollTrigger: {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: mobile ? 0.12 : true,
      },
    })
    .fromTo('.hero-art', { '--journey': 0 }, { '--journey': 1, ease: journey }, 0)
    .to('.hero-art', { yPercent: mobile ? 10 : 16 }, 0)
    .to('.hero-foot .explore', { autoAlpha: 0, duration: 0.15 }, 0.03)
    .to('.hero-copy', { opacity: 0, duration: 0.24, ease: 'sine.inOut' }, 0)

  const landscape = document.querySelector('.landscape')
  if (landscape) timeline.to(landscape, { scale: maxScale, ease: zoom }, 0)
}

function interlude(mobile: boolean) {
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: '.interlude',
      start: 'top bottom',
      end: 'bottom top',
      scrub: mobile ? 0.15 : true,
      toggleClass: 'in-view',
    },
    defaults: { ease: 'none', force3D: true },
  })

  const mountain = document.querySelector('.interlude img')
  if (mountain) {
    timeline.fromTo(
      mountain,
      { scale: 1.04, yPercent: -2, transformOrigin: '80% 42%' },
      { scale: mobile ? 1.16 : 1.48, yPercent: mobile ? 6 : 10, duration: 1, ease: 'power1.in' },
      0,
    )
  }

  if (!mobile) {
    timeline.fromTo(
      '.interlude .starlight',
      { scale: 0.8, opacity: 0 },
      { scale: 1.85, opacity: 1, duration: 1 },
      0,
    )
    gsap.from('.interlude span', {
      opacity: 0.28,
      stagger: 0.06,
      duration: 0.4,
      ease: 'none',
      scrollTrigger: {
        trigger: '.interlude .principle',
        start: 'top 88%',
        end: 'bottom 72%',
        scrub: true,
      },
    })
  } else {
    gsap.from('.interlude .principle', {
      opacity: 0.25,
      y: 16,
      duration: 0.65,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.interlude .principle', start: 'top 88%', once: true },
    })
  }
}

function observeReveals() {
  const entrances = new Map<Element, gsap.core.Tween>()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        entrances.get(target)?.play()
        entrances.delete(target)
      }
    },
    { rootMargin: `0px 0px -${Math.round(window.innerHeight * 0.08)}px` },
  )

  for (const element of document.querySelectorAll('[data-reveal]')) {
    const entrance = gsap.from(element, {
      paused: true,
      opacity: 0.12,
      y: 18,
      duration: 0.6,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    })
    entrances.set(element, entrance)
    observer.observe(element)
  }
  return () => {
    observer.disconnect()
    entrances.clear()
  }
}

function projectScenes(mobile: boolean) {
  for (const trigger of document.querySelectorAll<HTMLElement>('.project-frame')) {
    const art = trigger.querySelector('.project-art')
    if (!art) continue

    if (mobile) {
      gsap.fromTo(
        art,
        { scale: 0.92, yPercent: 8 },
        {
          scale: 1.04,
          yPercent: -4,
          ease: 'none',
          scrollTrigger: {
            trigger,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.15,
          },
        },
      )
      continue
    }

    const compact = !!trigger.closest('.other-work')
    const direction = trigger.dataset.artwork === 'records.webp' ? -1 : 1
    gsap
      .timeline({
        scrollTrigger: {
          trigger,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })
      .fromTo(
        art,
        { scale: 0.64, yPercent: 15, rotationY: 30 * direction, rotationX: 12 },
        { scale: 1, yPercent: 0, rotationY: 0, rotationX: 0, duration: 0.46, ease: 'none' },
        0,
      )
      .to(
        art,
        {
          scale: compact ? 1.08 : 1.22,
          yPercent: compact ? 0 : -6,
          rotationY: -18 * direction,
          duration: 0.46,
          ease: 'none',
        },
        0.54,
      )
  }
}

export default function useCinema(heroReady: boolean) {
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(
      {
        desktop: '(pointer: fine) and (min-width: 769px) and (prefers-reduced-motion: no-preference)',
        mobile: '(pointer: coarse) and (prefers-reduced-motion: no-preference), (max-width: 768px) and (prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const mobile = Boolean(context.conditions?.mobile)
        if (!mobile) {
          gsap.to('.orbit', {
            rotation: 92,
            transformOrigin: '50% 50%',
            ease: 'none',
            scrollTrigger: { trigger: '.toolkit', start: 'top 75%', end: 'bottom top', scrub: true },
          })
        }
        hero(mobile)
        interlude(mobile)
        projectScenes(mobile)
        return observeReveals()
      },
    )
    return () => media.revert()
  })

  useGSAP(
    () => {
      if (!heroReady) return
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        heroEntrance()
      })
      return () => media.revert()
    },
    { dependencies: [heroReady] },
  )
}
