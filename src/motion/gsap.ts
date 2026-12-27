import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

// useSmoothScroll observes layout changes without refreshing during mobile toolbar movement.
ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange' })

export { gsap, ScrollTrigger, useGSAP }
