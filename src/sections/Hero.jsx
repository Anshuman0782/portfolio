import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReady } from '../lib/context'
import { personalInfo, projects } from '../data/portfolioData'
import { EASE } from '../components/Reveal'
import Magnetic from '../components/Magnetic'
import { scrollToId } from '../lib/lenis'

// Scales a single line of text so it exactly fills its container's width.
function useFit(deps = []) {
  const box = useRef(null)
  const text = useRef(null)
  const [size, setSize] = useState(null)
  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !text.current) return
      text.current.style.fontSize = '100px'
      const w = text.current.scrollWidth
      const s = (box.current.clientWidth / w) * 100
      text.current.style.fontSize = `${s}px`
      setSize(s)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box.current)
    document.fonts?.ready.then(fit)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useLayoutEffect(() => {
    if (text.current && size) text.current.style.fontSize = `${size}px`
  }, [size])
  return { box, text, size }
}

function Chars({ text, play, delay = 0, className = '' }) {
  return (
    <span className={`inline-flex ${className}`} aria-hidden="true">
      {[...text].map((c, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.06em] -mb-[0.06em]">
          <motion.span
            className="inline-block"
            initial={{ y: '108%' }}
            animate={play ? { y: '0%' } : { y: '108%' }}
            transition={{ duration: 1.25, ease: EASE, delay: delay + i * 0.045 }}
          >
            {c}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

function RoleTicker() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % personalInfo.roles.length), 2600)
    return () => clearInterval(id)
  }, [])
  return (
    <span className="relative inline-block h-[1.3em] overflow-hidden align-bottom">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={i}
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.45, ease: EASE }}
          className="block whitespace-nowrap text-bone"
        >
          {personalInfo.roles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function Badge() {
  const txt = 'OPEN TO WORK ✺ FULL-STACK ✺ AI/ML ✺ '
  return (
    <Magnetic strength={0.25}>
      <button onClick={() => scrollToId('contact')} className="group relative block h-28 w-28 md:h-36 md:w-36" aria-label="Get in touch" data-cursor="Hire">
        <svg viewBox="0 0 100 100" className="spin-slow absolute inset-0 h-full w-full">
          <defs>
            <path id="badge-c" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
          </defs>
          <text className="fill-bone font-mono text-[7.2px] tracking-[0.12em]">
            <textPath href="#badge-c">{txt}</textPath>
          </text>
        </svg>
        <span className="absolute inset-[30%] flex items-center justify-center rounded-full bg-signal text-ink transition-transform duration-700 ease-expo group-hover:scale-110">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="-rotate-45 transition-transform duration-700 ease-expo group-hover:rotate-0"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </button>
    </Magnetic>
  )
}

export default function Hero() {
  const play = useReady()
  const ref = useRef(null)
  const { box, text, size } = useFit()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-16%'])
  const x2 = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const year = new Date().getFullYear()

  const meta = (d) => ({
    initial: { opacity: 0, y: 14 },
    animate: play ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1, ease: EASE, delay: d },
  })

  return (
    <section id="top" data-shape="0" ref={ref} className="px-site relative flex min-h-[100svh] flex-col justify-between overflow-hidden pb-6 pt-28 md:pb-8 md:pt-32">
      {/* top meta row */}
      <motion.div style={{ opacity: fade }} className="grid grid-cols-2 gap-6 md:grid-cols-12">
        <motion.div {...meta(0.6)} className="col-span-1 md:col-span-3">
          <p className="label text-bone">(Portfolio ©{year})</p>
          <p className="label mt-1">Index — {String(projects.length).padStart(2, '0')} projects</p>
        </motion.div>
        <motion.p {...meta(0.7)} className="order-3 col-span-2 max-w-[34ch] text-[15px] leading-relaxed text-bone-dim md:order-none md:col-span-4 md:col-start-5">
          {personalInfo.tagline}
        </motion.p>
        <motion.div {...meta(0.8)} className="col-span-1 text-right md:col-span-3 md:col-start-10">
          <p className="label inline-flex items-center gap-2 text-bone">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
            </span>
            {personalInfo.availability}
          </p>
          <p className="label mt-1">{personalInfo.coords}</p>
        </motion.div>
      </motion.div>

      {/* name */}
      <h1 className="relative my-10 select-none" aria-label={personalInfo.name}>
        <motion.span ref={box} style={{ x: x1 }} className="block w-full mix-blend-difference">
          <span ref={text} className="t-wide inline-block whitespace-nowrap uppercase text-bone" style={{ fontSize: size ? `${size}px` : '15vw', visibility: size ? 'visible' : 'hidden' }}>
            <Chars text={personalInfo.firstName} play={play && !!size} delay={0.1} />
          </span>
        </motion.span>
        <span className="mt-[1vw] flex items-center justify-end gap-[3vw]">
          <motion.span {...meta(1.1)} className="hidden md:block">
            <Badge />
          </motion.span>
          <motion.span style={{ x: x2 }} className="t-serif block text-[22vw] leading-[0.8] text-bone mix-blend-difference md:text-[17.5vw]">
            <Chars text={personalInfo.lastName} play={play} delay={0.35} />
          </motion.span>
        </span>
      </h1>

      {/* bottom row */}
      <motion.div style={{ opacity: fade }} className="grid grid-cols-2 items-end gap-6 md:grid-cols-12">
        <motion.button {...meta(1.2)} onClick={() => scrollToId('about')} className="group col-span-1 flex items-center gap-3 text-left md:col-span-3" aria-label="Scroll to about">
          <span className="relative h-12 w-px overflow-hidden bg-line">
            <motion.span className="absolute left-0 top-0 h-1/2 w-px bg-signal" animate={{ y: ['-100%', '200%'] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
          </span>
          <span className="label group-hover:text-bone">Scroll to explore</span>
        </motion.button>
        <motion.div {...meta(1.3)} className="col-span-2 order-first text-[clamp(1.1rem,1.6vw,1.4rem)] md:order-none md:col-span-5 md:col-start-5">
          <span className="text-mute">Currently — </span>
          <RoleTicker />
        </motion.div>
        <motion.div {...meta(1.4)} className="col-span-1 flex justify-end gap-3 md:col-span-3 md:col-start-10">
          <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="btn-pill hidden sm:inline-flex">Résumé ↗</a>
          <button onClick={() => scrollToId('work')} className="btn-pill border-signal bg-signal !text-ink before:!bg-bone">View work</button>
        </motion.div>
      </motion.div>
    </section>
  )
}
