import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useReady } from '../lib/context'
import { personalInfo } from '../data/portfolioData'
import { EASE } from '../components/Reveal'
import { scrollToId } from '../lib/lenis'
import { field, reducedMotion } from '../lib/store'
import SignalRings from '../components/SignalRings'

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

function Chars({ text, play, delay = 0, className = '', refs }) {
  return (
    <span className={`inline-flex ${className}`} aria-hidden="true">
      {[...text].map((c, i) => (
        <span key={i} ref={refs ? (el) => (refs.current[i] = el) : undefined} className="inline-block origin-bottom overflow-hidden pb-[0.06em] -mb-[0.06em] will-change-transform">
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

/* Letters stretch toward the cursor like a magnetic lens, and drift apart
   as the hero scrolls away. Pure transforms, so the fitted width never changes. */
function useLetterField(refs, progress, active) {
  useEffect(() => {
    if (!active || reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return
    const cur = refs.current.map(() => ({ k: 0 }))
    let mx = -9999
    let my = -9999
    let raf
    const move = (e) => {
      mx = e.clientX
      my = e.clientY
    }
    const loop = () => {
      const p = progress.get()
      const n = refs.current.length
      refs.current.forEach((el, i) => {
        if (!el) return
        const r = el.getBoundingClientRect()
        const dx = mx - (r.left + r.width / 2)
        const dy = my - (r.top + r.height / 2)
        const target = Math.exp(-(dx * dx) / (2 * 150 * 150)) * Math.exp(-(dy * dy) / (2 * 260 * 260))
        const c = cur[i]
        c.k += (target - c.k) * 0.14
        const spread = (i - (n - 1) / 2) * p * 46
        const skew = Math.max(-1, Math.min(1, dx / 220)) * -c.k * 7
        el.style.transform = `translate3d(${spread}px, ${-c.k * 3}%, 0) scaleY(${1 + c.k * 0.24}) skewX(${skew}deg)`
        el.style.filter = p > 0.02 ? `blur(${p * 6}px)` : ''
      })
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
    }
  }, [refs, progress, active])
}

export default function Hero() {
  const play = useReady()
  const ref = useRef(null)
  const { box, text, size } = useFit()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const x1 = useTransform(scrollYProgress, [0, 1], ['0%', '-10%'])
  const x2 = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])
  const fade = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const letters = useRef([])
  useMotionValueEvent(scrollYProgress, 'change', (v) => (field.hero = Math.min(1, v * 1.1)))
  useEffect(() => () => (field.hero = 0), [])
  useLetterField(letters, scrollYProgress, play && !!size)

  const meta = (d) => ({
    initial: { opacity: 0, y: 14 },
    animate: play ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1, ease: EASE, delay: d },
  })

  return (
    <section id="top" data-shape="0" ref={ref} className="px-site relative flex min-h-[100svh] items-end overflow-hidden pb-12 pt-28 md:items-center md:pb-10">
      <SignalRings className="-z-[1]" />

      {/* Left column holds all the copy; the 3D core owns the right side */}
      <div className="relative w-full md:w-[60%] lg:w-[57%]">
        <motion.p {...meta(0.8)} className="inline-flex items-center gap-2.5 rounded-full border border-line bg-ink/40 px-4 py-2 text-sm text-bone backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
          </span>
          {personalInfo.availability}
        </motion.p>

        <h1 className="mt-7 select-none md:mt-9" aria-label={personalInfo.name}>
          <motion.span ref={box} style={{ x: x1 }} className="block w-full">
            <span ref={text} className="t-wide inline-block whitespace-nowrap uppercase leading-[0.86] text-bone" style={{ fontSize: size ? `${size}px` : '9vw', visibility: size ? 'visible' : 'hidden' }}>
              <Chars text={personalInfo.firstName} play={play && !!size} delay={0.1} refs={letters} />
            </span>
          </motion.span>
          <motion.span
            style={{ x: x2, fontSize: size ? `${size * 1.18}px` : '10vw', visibility: size ? 'visible' : 'hidden' }}
            className="t-serif block text-right leading-[0.9] text-bone"
          >
            <Chars text={personalInfo.lastName} play={play && !!size} delay={0.35} />
          </motion.span>
        </h1>

        <motion.div style={{ opacity: fade }} className="mt-8 flex flex-col gap-6 md:mt-10 sm:flex-row sm:items-center sm:justify-between">
          <motion.p {...meta(1.2)} className="max-w-[30rem] text-[clamp(1.05rem,1.4vw,1.3rem)] leading-snug text-bone-dim">
            {personalInfo.headline}
          </motion.p>
          <motion.div {...meta(1.35)} className="flex shrink-0 gap-3">
            <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="btn-pill">Résumé ↗</a>
            <button onClick={() => scrollToId('work')} className="btn-pill border-signal bg-signal !text-ink before:!bg-bone">View work</button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
