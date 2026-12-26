import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../sections/Hero'
import About from '../sections/About'
import Work from '../sections/Work'
import Experience from '../sections/Experience'
import Toolkit from '../sections/Toolkit'
import Contact from '../sections/Contact'
import Footer from '../components/Footer'
import { emit, field } from '../lib/store'
import { scrollToId } from '../lib/lenis'

export default function Home() {
  const { hash } = useLocation()

  // Each section tells the particle field which shape to become.
  useEffect(() => {
    field.target = 0
    const els = document.querySelectorAll('[data-shape]')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            field.target = Number(e.target.dataset.shape)
            emit('section', e.target.id)
          }
        })
      },
      { rootMargin: '-48% 0px -48% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!hash) return
    const id = hash.slice(1)
    const t = setTimeout(() => scrollToId(id, { duration: 1.2 }), 700)
    return () => clearTimeout(t)
  }, [hash])

  return (
    <main>
      <Hero />
      <About />
      <Work />
      <Experience />
      <Toolkit />
      <Contact />
      <Footer />
    </main>
  )
}
