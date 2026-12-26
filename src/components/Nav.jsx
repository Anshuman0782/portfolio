import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { personalInfo, sections, socialLinks } from '../data/portfolioData'
import { on, useClock } from '../lib/store'
import { getLenis, scrollToId } from '../lib/lenis'
import Magnetic from './Magnetic'
import { EASE } from './Reveal'

export function useGoTo() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (id) => {
    if (pathname === '/') scrollToId(id)
    else navigate(id === 'top' ? '/' : `/#${id}`)
  }
}

function Roll({ children }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  )
}

export default function Nav() {
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const [hiddenBar, setHiddenBar] = useState(false)
  const goTo = useGoTo()
  const time = useClock(personalInfo.timezone)
  const { pathname } = useLocation()

  useEffect(() => on('section', setActive), [])
  useEffect(() => setOpen(false), [pathname])

  // hide bar on scroll down, show on scroll up
  useEffect(() => {
    let last = window.scrollY
    const fn = () => {
      const y = window.scrollY
      setHiddenBar(y > 200 && y > last + 2)
      if (y < last - 2) setHiddenBar(false)
      last = y
    }
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    const l = getLenis()
    if (open) l?.stop()
    else l?.start()
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  const go = (id) => {
    setOpen(false)
    setTimeout(() => goTo(id), open ? 450 : 0)
  }

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hiddenBar && !open ? -100 : 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="px-site fixed inset-x-0 top-0 z-50 flex items-center justify-between py-5 mix-blend-difference md:py-6"
      >
        <Link to="/" onClick={(e) => { if (pathname === '/') { e.preventDefault(); scrollToId('top') } }} className="group flex items-center gap-3 text-bone" aria-label="Home">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-bone/40 text-[13px] font-semibold tracking-tight transition-colors duration-500 group-hover:border-bone">
            <span className="t-serif text-base">a</span>S
          </span>
          <span className="hidden text-sm leading-tight sm:block">
            <Roll>{personalInfo.name}</Roll>
            <span className="block text-[11px] text-bone/50">Full-Stack & AI/ML Engineer</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Sections">
          {sections.map((s) => (
            <button key={s.id} onClick={() => go(s.id)} className="group relative flex items-baseline gap-1.5 px-3 py-2 text-sm text-bone">
              <span className="font-mono text-[10px] text-bone/45">{s.n}</span>
              <Roll>{s.label}</Roll>
              <span className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-bone transition-transform duration-700 ease-expo ${active === s.id && pathname === '/' ? 'scale-x-100' : 'scale-x-0'}`} />
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-4 text-bone">
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-bone/60 md:block">
            KOL <span className="text-bone">{time}</span> IST
          </span>
          <Magnetic className="hidden lg:inline-block">
            <button onClick={() => go('contact')} className="btn-pill !py-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Let's talk
            </button>
          </Magnetic>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 items-center gap-3 rounded-full border border-bone/40 px-4 text-sm lg:hidden"
            aria-expanded={open}
            aria-label="Menu"
          >
            <span>{open ? 'Close' : 'Menu'}</span>
            <span className="relative block h-2.5 w-5">
              <span className={`absolute left-0 top-0 h-px w-full bg-bone transition-transform duration-500 ${open ? 'translate-y-[5px] rotate-45' : ''}`} />
              <span className={`absolute bottom-0 left-0 h-px w-full bg-bone transition-transform duration-500 ${open ? '-translate-y-[4px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="px-site fixed inset-0 z-[45] flex flex-col justify-between bg-ink pb-8 pt-28"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {sections.map((s, i) => (
                <div key={s.id} className="overflow-hidden border-b border-line">
                  <motion.button
                    onClick={() => go(s.id)}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.06 }}
                    className="flex w-full items-baseline justify-between py-4 text-left"
                  >
                    <span className="t-wide text-[13vw] leading-none sm:text-7xl">{s.label}</span>
                    <span className="font-mono text-xs text-mute">{s.n}</span>
                  </motion.button>
                </div>
              ))}
            </nav>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.5 } }} className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-bone-dim">
              {socialLinks.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="link-u">{s.label}</a>
              ))}
              <a href={`mailto:${personalInfo.email}`} className="link-u">Email</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
