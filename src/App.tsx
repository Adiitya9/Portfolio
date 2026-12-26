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

export default function App() {
  useSmoothScroll()
  useCinema()
  return (
    <>
      <Preloader />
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
    </>
  )
}
