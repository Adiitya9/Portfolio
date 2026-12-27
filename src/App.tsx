import Navigation from './layout/Navigation'
import Footer from './layout/Footer'
import Hero from './sections/Hero'
import { About, Skills } from './sections/Profile'
import { Experience, Education, Certifications } from './sections/Background'
import Interlude from './sections/Interlude'
import Projects from './sections/Projects'
import Contact from './sections/Contact'
import useSmoothScroll from './motion/useSmoothScroll'
import useCinema from './motion/useCinema'
import Preloader from './ui/Preloader'
import { usePreloader } from './ui/preloaderState'

export default function App() {
  const phase = usePreloader()
  const blocking = phase !== 'done'
  useSmoothScroll(blocking)
  useCinema(phase !== 'visible')

  return (
    <>
      <Preloader phase={phase} />
      <div inert={blocking || undefined}>
        <Navigation />
        <main>
          <Hero />
          <About />
          <Skills />
          <Experience />
          <Interlude />
          <Projects />
          <Education />
          <Certifications />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
