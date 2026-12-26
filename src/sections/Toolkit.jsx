import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Suspense, lazy, useCallback, useMemo, useRef, useState } from 'react'
import { skills, techStack } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'
import Marquee from '../components/Marquee'
import { hasWebGL } from '../lib/store'
import { GLBoundary } from '../lib/context'

const Keyboard = lazy(() => import('../three/Keyboard'))

function Meter({ value }) {
  return (
    <div className="flex gap-1" aria-label={`${value} out of 100`}>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={`h-2 w-4 rounded-[2px] transition-colors duration-300 ${i < Math.round(value / 10) ? 'bg-signal' : 'bg-bone/10'}`} />
      ))}
    </div>
  )
}

export default function Toolkit() {
  const [current, setCurrent] = useState({ label: 'React', category: 'Web & Cloud', level: 95, mode: 'idle' })
  const soundRef = useRef(true)
  const [sound, setSound] = useState(true)
  const stage = useRef(null)
  const inView = useInView(stage, { margin: '200px 0px' })
  const gl = useMemo(() => hasWebGL(), [])

  const onKey = useCallback((k, mode) => {
    if (k.type === 'skill') setCurrent({ label: k.label, category: k.category, level: k.level, mode })
    else if (k.type === 'mod') setCurrent({ label: k.category, category: 'Discipline', level: null, mode })
    else if (k.type === 'space') setCurrent({ label: 'Ship it', category: 'Always', level: null, mode })
  }, [])

  const toggleSound = () => {
    soundRef.current = !soundRef.current
    setSound(soundRef.current)
  }

  return (
    <section id="toolkit" data-shape="4" className="relative py-28 md:py-44">
      <div className="px-site">
        <SectionLabel n="04" label="Toolkit" right="Interactive" />
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal text="A stack at your *fingertips*" className="t-wide max-w-[11ch] text-[clamp(2.6rem,6.4vw,6.8rem)]" />
          <FadeIn className="max-w-[36ch] text-bone-dim md:pb-3">
            Hover or tap a key. Each row is a discipline: languages, web & cloud, AI/ML and tools. Every key plays a note, a nod to Code2Music.
          </FadeIn>
        </div>
      </div>

      <div ref={stage} className="relative mt-6 h-[48vh] min-h-[340px] md:mt-0 md:h-[82vh]" data-cursor="Press">
        {gl ? (
          <GLBoundary>
            <Suspense fallback={null}>
              <Keyboard onKey={onKey} soundRef={soundRef} active={inView} />
            </Suspense>
          </GLBoundary>
        ) : null}

        {/* readout */}
        <div className="px-site pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6">
          <div className="min-w-0">
            <p className="label mb-2 flex items-center gap-2">
              <span className={`h-1.5 w-1.5 rounded-full ${current.mode === 'ghost' ? 'bg-bone/40' : 'bg-signal'}`} />
              {current.mode === 'ghost' ? 'Auto-typing' : current.mode === 'press' ? 'Pressed' : 'Hovering'}
            </p>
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
              {current.level != null && <Meter value={current.level} />}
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

      {/* accessible list of everything on the keyboard */}
      <div className="px-site mt-16 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {skills.map((cat, ci) => (
          <FadeIn key={cat.category} delay={ci * 0.06}>
            <p className="label mb-4 flex items-center gap-2">
              <span className="rounded bg-signal px-1.5 py-0.5 text-[10px] font-semibold text-ink">{cat.key}</span>
              {cat.category}
            </p>
            <ul className="space-y-2">
              {cat.items.map((s) => (
                <li key={s.name} className="group flex items-baseline justify-between gap-3 border-b border-line pb-2 text-sm">
                  <span className="text-bone transition-transform duration-500 ease-expo group-hover:translate-x-1">{s.name}</span>
                  <span className="font-mono text-[11px] text-mute">{s.level}</span>
                </li>
              ))}
            </ul>
          </FadeIn>
        ))}
      </div>

      <Marquee speed={2.5} className="mt-24 border-y border-line py-6">
        {techStack.map((t) => (
          <span key={t} className="flex items-center gap-8 pr-8 text-[clamp(1.6rem,3.4vw,3rem)]">
            <span className="t-wide">{t}</span>
            <span className="t-serif text-signal">✺</span>
          </span>
        ))}
      </Marquee>
    </section>
  )
}
