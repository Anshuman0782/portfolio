import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { skills } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'
import { hasWebGL } from '../lib/store'
import { GLBoundary, useReady } from '../lib/context'

const Keyboard = lazy(() => import('../three/Keyboard'))

export default function Toolkit() {
  const [current, setCurrent] = useState({ label: 'React.js', category: 'Web Development', mode: 'idle' })
  const soundRef = useRef(true)
  const [sound, setSound] = useState(true)
  const stage = useRef(null)
  const inView = useInView(stage, { margin: '200px 0px' })
  // The keyboard is a second WebGL scene: build it after the intro, or as soon as it's near view
  const near = useInView(stage, { once: true, margin: '1200px 0px' })
  const ready = useReady()
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!ready) return
    const t = setTimeout(() => setIdle(true), 2500)
    return () => clearTimeout(t)
  }, [ready])
  const gl = useMemo(() => hasWebGL(), [])

  const onKey = useCallback((k, mode) => {
    if (k.type === 'skill') setCurrent({ label: k.label, category: k.category, mode })
    else if (k.type === 'mod') setCurrent({ label: k.category, category: 'Discipline', mode })
    else if (k.type === 'space') setCurrent({ label: 'Ship it', category: 'Always', mode })
  }, [])

  const toggleSound = () => {
    soundRef.current = !soundRef.current
    setSound(soundRef.current)
  }

  return (
    <section id="toolkit" data-shape="4" className="relative py-28 md:py-44">
      <div className="px-site">
        <SectionLabel n="04" label="Toolkit" />
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal text="A stack at your *fingertips*" className="t-wide max-w-[11ch] text-[clamp(2.6rem,6.4vw,6.8rem)]" />
          <FadeIn className="max-w-[36ch] text-bone-dim md:pb-3">
            Hover or tap a key. Each row is a discipline: languages, AI/ML, web and data & cloud. Every key plays a note, a nod to Code2Music.
          </FadeIn>
        </div>
      </div>

      <div ref={stage} className="relative mt-6 h-[48vh] min-h-[340px] md:mt-0 md:h-[82vh]" data-cursor="Press">
        {gl && (near || idle) ? (
          <GLBoundary>
            <Suspense fallback={null}>
              <Keyboard onKey={onKey} soundRef={soundRef} active={inView} />
            </Suspense>
          </GLBoundary>
        ) : null}

        {/* readout */}
        <div className="px-site pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6">
          <div className="min-w-0">
            <div className="h-[1.05em] overflow-hidden text-[clamp(2rem,5vw,4.5rem)] leading-none">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.label}
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '-100%' }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className="t-wide truncate"
                >
                  {current.label}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-3 flex items-center gap-4">
              <span className="t-serif text-lg text-signal">{current.category}</span>
            </div>
          </div>
          <button
            onClick={toggleSound}
            className="pointer-events-auto flex shrink-0 items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-bone-dim transition-colors hover:border-bone hover:text-bone"
            aria-pressed={sound}
          >
            <span className="flex h-3 items-end gap-[2px]">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-[2px] bg-current"
                  animate={sound ? { height: ['30%', '100%', '50%', '80%', '30%'] } : { height: '20%' }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </span>
            Sound {sound ? 'on' : 'off'}
          </button>
        </div>
      </div>

      {/* everything on the keyboard, plus the rest of the toolkit */}
      <div className="px-site mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-[1.5rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {skills.map((cat, ci) => (
          <FadeIn key={cat.category} delay={ci * 0.06} className="group relative bg-ink p-6 md:p-7">
            <h3 className="t-serif text-[1.9rem] leading-none">{cat.category}</h3>
            <div className="mt-6 flex flex-wrap gap-1.5">
              {cat.items.map((s) => (
                <span key={s} className="rounded-full border border-line bg-ink-2 px-3 py-1.5 text-[13px] text-bone transition-colors duration-300 hover:border-bone">
                  {s}
                </span>
              ))}
              {cat.more.map((s) => (
                <span key={s} className="rounded-full border border-dashed border-line px-3 py-1.5 text-[13px] text-bone-dim transition-colors duration-300 hover:border-bone hover:text-bone">
                  {s}
                </span>
              ))}
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}
