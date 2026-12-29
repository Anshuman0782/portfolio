import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { personalInfo, sections, socialLinks } from '../data/portfolioData'
import { on } from '../lib/store'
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
  const [scrolled, setScrolled] = useState(false)
  const [hover, setHover] = useState('')
  const goTo = useGoTo()
  const { pathname } = useLocation()

  useEffect(() => on('section', setActive), [])
  useEffect(() => setOpen(false), [pathname])

  // hide bar on scroll down, show on scroll up
  useEffect(() => {
    let last = window.scrollY
    const fn = () => {
      const y = window.scrollY
      setScrolled(y > 40)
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
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: hiddenBar && !open ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="px-site pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between py-4 md:py-5"
      >
        <Link
          to="/"
          onClick={(e) => { if (pathname === '/') { e.preventDefault(); scrollToId('top') } }}
          className={`group pointer-events-auto flex items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-4 transition-colors duration-500 ${scrolled || open ? 'border-line bg-ink/70 backdrop-blur-xl' : 'border-transparent'}`}
          aria-label="Home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-bone text-[13px] font-semibold tracking-tight text-ink">
            <span className="absolute inset-0 translate-y-full rounded-full bg-signal transition-transform duration-500 ease-expo group-hover:translate-y-0" />
            <span className="relative"><span className="t-serif text-base">a</span>S</span>
          </span>
          <span className="hidden text-sm font-medium text-bone sm:block"><Roll>{personalInfo.name}</Roll></span>
        </Link>

        <nav
          className={`pointer-events-auto absolute left-1/2 hidden -translate-x-1/2 items-center rounded-full border p-1 transition-colors duration-500 lg:flex ${scrolled ? 'border-line bg-ink/70 backdrop-blur-xl' : 'border-line/60 bg-ink/30 backdrop-blur-md'}`}
          aria-label="Sections"
          onPointerLeave={() => setHover('')}
        >
          {sections.map((s) => {
            const on = (hover || (pathname === '/' ? active : '')) === s.id
            return (
              <button
                key={s.id}
                onClick={() => go(s.id)}
                onPointerEnter={() => setHover(s.id)}
                className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${on ? 'text-ink' : 'text-bone-dim hover:text-bone'}`}
                aria-current={active === s.id && pathname === '/' ? 'true' : undefined}
              >
                {on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-bone" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                <span className="relative">{s.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <a
            href={personalInfo.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className={`hidden rounded-full border px-4 py-2.5 text-[13px] font-medium text-bone transition-colors duration-500 hover:border-bone md:inline-flex ${scrolled ? 'border-line bg-ink/70 backdrop-blur-xl' : 'border-line/60'}`}
          >
            <Roll>Résumé ↗</Roll>
          </a>
          <Magnetic className="hidden lg:inline-block">
            <button onClick={() => go('contact')} className="btn-pill border-signal bg-signal !py-2.5 !text-[13px] !text-ink before:!bg-bone">
              Let's talk
            </button>
          </Magnetic>
          <button
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 items-center gap-3 rounded-full border border-line bg-ink/70 px-4 text-sm text-bone backdrop-blur-xl lg:hidden"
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
              <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="link-u">Résumé</a>
              <a href={`mailto:${personalInfo.email}`} className="link-u">Email</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
