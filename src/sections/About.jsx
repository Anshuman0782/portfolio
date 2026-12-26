import { animate, motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { education, personalInfo, projects } from '../data/portfolioData'
import { FadeIn, ScrollWords, SectionLabel } from '../components/Reveal'

function Counter({ to, suffix = '', prefix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 2, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [inView, to])
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{v}{suffix}
    </span>
  )
}

// Portrait card with real depth: layers sit at different Z and the card tilts toward the pointer.
function Portrait() {
  const ref = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 150, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 150, damping: 18 })
  const glareX = useTransform(mx, [-0.5, 0.5], ['0%', '100%'])
  const glareY = useTransform(my, [-0.5, 0.5], ['0%', '100%'])
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,.35), transparent 50%)`)

  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <div className="[perspective:1100px]">
      <motion.div
        ref={ref}
        onPointerMove={move}
        onPointerLeave={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="group relative aspect-[4/5] w-full rounded-[1.4rem] border border-line bg-ink-3"
      >
        {/* backdrop grid + glow */}
        <div className="absolute inset-0 overflow-hidden rounded-[1.4rem]" style={{ transform: 'translateZ(0px)' }}>
          <div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'linear-gradient(rgba(237,232,223,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(237,232,223,.06) 1px,transparent 1px)', backgroundSize: '28px 28px' }} />
          <div className="absolute -right-1/4 top-0 h-3/4 w-3/4 rounded-full bg-signal/40 blur-[80px]" />
          <span className="t-wide absolute -left-2 bottom-2 text-[9rem] leading-none text-bone/[0.04]">AS</span>
        </div>
        <img
          src={personalInfo.avatarUrl}
          alt={personalInfo.name}
          className="absolute inset-x-0 bottom-0 mx-auto h-[92%] w-auto object-contain grayscale contrast-[1.15] transition-[filter] duration-700 group-hover:grayscale-0"
          style={{ transform: 'translateZ(60px)' }}
          draggable="false"
        />
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-[1.4rem] opacity-0 mix-blend-overlay transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: glare }}
        />
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-line bg-ink/70 px-3 py-1.5 backdrop-blur" style={{ transform: 'translateZ(90px)' }}>
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          <span className="font-mono text-[10px] uppercase tracking-[0.14em]">{personalInfo.city}, IN</span>
        </div>
        <div className="absolute bottom-4 right-4 rounded-xl border border-line bg-ink/70 px-3 py-2 text-right backdrop-blur" style={{ transform: 'translateZ(110px)' }}>
          <p className="text-sm">{personalInfo.name}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute">Full-Stack · AI/ML</p>
        </div>
      </motion.div>
    </div>
  )
}

const STATS = [
  { to: projects.length, suffix: '', label: 'Projects shipped' },
  { to: 4, suffix: '+', label: 'Years of coding' },
  { to: 2, suffix: '', label: 'Dev internships' },
  { to: 3, suffix: 'rd', label: 'ICDMAI Hackathon ’25' },
]

export default function About() {
  return (
    <section id="about" data-shape="1" className="px-site relative py-28 md:py-44">
      <SectionLabel n="01" label="About" right="Who I am" />

      <ScrollWords
        className="max-w-[19em] font-display text-[clamp(1.85rem,4.4vw,4.4rem)] font-medium leading-[1.04] tracking-[-0.035em]"
        text="I build software that *thinks* and *feels* fast. Real-time chat platforms, e-commerce engines, agentic AI that reads entire codebases, and a quantum lab that breaks RSA. Product-minded, detail-obsessed, *shipping* from Kolkata."
      />

      <div className="mt-24 grid grid-cols-1 gap-14 md:mt-36 md:grid-cols-12 md:gap-8">
        <FadeIn className="md:col-span-5 lg:col-span-4">
          <Portrait />
        </FadeIn>

        <div className="md:col-span-7 md:col-start-6 lg:col-span-7 lg:col-start-6">
          <FadeIn>
            <p className="label mb-5">Profile</p>
            <p className="max-w-[46ch] text-lg leading-relaxed text-bone-dim md:text-xl">{personalInfo.bio}</p>
          </FadeIn>

          <div className="mt-14 grid grid-cols-2 border-t border-line lg:grid-cols-4">
            {STATS.map((s, i) => (
              <FadeIn key={s.label} delay={i * 0.08} className={`border-b border-line py-6 pr-4 ${i % 2 === 0 ? '' : 'pl-4 border-l lg:border-l-0'} lg:border-b-0 ${i > 0 ? 'lg:border-l lg:pl-5' : ''}`}>
                <div className="t-wide text-[clamp(2.4rem,4vw,3.6rem)] text-bone">
                  <Counter to={s.to} suffix={s.suffix} />
                </div>
                <p className="mt-2 text-sm text-mute">{s.label}</p>
              </FadeIn>
            ))}
          </div>

          <FadeIn className="mt-16">
            <p className="label mb-5">Education</p>
            <ul>
              {education.map((e) => (
                <li key={e.school} className="group grid grid-cols-12 items-baseline gap-4 border-t border-line py-5 last:border-b">
                  <span className="col-span-12 font-mono text-xs text-mute sm:col-span-3">{e.period}</span>
                  <span className="col-span-12 text-lg transition-transform duration-700 ease-expo group-hover:translate-x-2 sm:col-span-5">{e.degree}</span>
                  <span className="col-span-12 text-bone-dim sm:col-span-4 sm:text-right">{e.school}</span>
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn className="mt-10 flex flex-wrap gap-3">
            <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="btn-pill">Download résumé ↗</a>
            <a href={`mailto:${personalInfo.email}`} className="btn-pill">Email me</a>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
