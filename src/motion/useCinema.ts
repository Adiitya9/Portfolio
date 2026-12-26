import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)
// Skip default resize auto-refreshes so mobile URL-bar collapse/expand never stutters mid-swipe;
// useSmoothScroll triggers refresh explicitly on width changes, font load, and <details> toggles.
ScrollTrigger.config({
  ignoreMobileResize: true,
  autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load',
})

function hero(mobile: boolean) {
  if (window.scrollY === 0 && (!location.hash || location.hash === '#home')) {
    gsap
      .timeline({ defaults: { ease: 'power3.out', opacity: 0 } })
      .from('.hero h1 > *', { yPercent: 22, duration: 0.72, stagger: 0.08 })
      .from('.roles', { y: 14, duration: 0.6 }, 0.18)
      .from('.hero-foot', { y: 10, duration: 0.5 }, 0.34)
  }

  // Match the ring's perspective until the hiker leaves the frame at 1.7x.
  // Ease into a limit to avoid scaling a full-screen texture to the near plane.
  const journey = gsap.parseEase('sine.out')
  const maxScale = mobile ? 1.95 : 2.8
  const zoom = (progress: number) => {
    const scale = 1 / (1 - 0.98 * journey(progress) ** 2)
    const range = maxScale - 1.7
    const eased = scale <= 1.7 ? scale : 1.7 + range * Math.tanh((scale - 1.7) / range)
    return (eased - 1) / (maxScale - 1)
  }

  gsap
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
    .to('.landscape', { scale: maxScale, transformOrigin: '50% 68%', ease: zoom }, 0)
    .to('.hero-foot .explore', { autoAlpha: 0, duration: 0.15 }, 0.03)
    .to('.hero-copy', { opacity: 0, duration: 0.24, ease: 'sine.inOut' }, 0)
}

function interlude(mobile: boolean) {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.interlude',
      start: 'top bottom',
      end: 'bottom top',
      scrub: mobile ? 0.15 : true,
      toggleClass: 'in-view',
    },
    defaults: { ease: 'none', force3D: true },
  })

  tl.fromTo(
    '.interlude img',
    { scale: 1.04, yPercent: -2, transformOrigin: '80% 42%' },
    { scale: mobile ? 1.16 : 1.48, yPercent: mobile ? 6 : 10, duration: 1, ease: 'power1.in' },
    0,
  )

  if (!mobile) {
    tl.fromTo(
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
      force3D: true,
      clearProps: 'transform',
      scrollTrigger: { trigger: '.interlude .principle', start: 'top 88%', once: true },
    })
  }
}

function chapters() {
  for (const trigger of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
    const inFooter = !!trigger.closest('footer')
    gsap.from(trigger, {
      opacity: 0.12,
      y: inFooter ? 0 : 18,
      duration: 0.6,
      ease: 'power2.out',
      force3D: true,
      clearProps: 'transform',
      scrollTrigger: {
        trigger,
        start: 'top 92%',
        once: true,
      },
    })
  }
}

function projectScenes(mobile: boolean) {
  for (const trigger of document.querySelectorAll<HTMLElement>('.project-frame')) {
    const art = trigger.querySelector('.art-depth')
    if (!art) continue

    if (mobile) {
      // Pure 2D GPU-composited motion avoids heavy 3D texture re-rasterization on mobile GPUs.
      gsap.fromTo(
        art,
        { scale: 0.92, yPercent: 8 },
        {
          scale: 1.04,
          yPercent: -4,
          ease: 'none',
          force3D: true,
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
        defaults: { force3D: true },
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

export default function useCinema() {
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
            force3D: true,
            scrollTrigger: { trigger: '.toolkit', start: 'top 75%', end: 'bottom top', scrub: true },
          })
        }
        hero(mobile)
        interlude(mobile)
        chapters()
        projectScenes(mobile)
      },
    )
    return () => media.revert()
  })
}
