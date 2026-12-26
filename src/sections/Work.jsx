import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'
import { ProjectImage } from '../components/Cover'
import { hasWebGL, preview, useMedia } from '../lib/store'
import { GLBoundary } from '../lib/context'

const HoverPreview = lazy(() => import('../three/HoverPreview'))

const Arrow = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
)

function Panel({ p, i, total, progress, mobile }) {
  // inner image drifts against the scroll for depth
  const x = useTransform(progress, [0, 1], ['6%', '-6%'])
  return (
    <Link
      to={`/work/${p.slug}`}
      data-cursor="View"
      className={`group relative flex shrink-0 flex-col ${mobile ? 'w-full' : 'h-[74vh] w-[62vw] xl:w-[56vw]'}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="label text-bone">{String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
        <span className="label">{p.category} · {p.platform}</span>
      </div>
      <div className={`relative overflow-hidden rounded-[1.25rem] border border-line bg-ink-3 ${mobile ? 'aspect-[16/10]' : 'flex-1'}`}>
        <motion.div style={mobile ? {} : { x, scale: 1.14 }} className="absolute inset-0">
          <ProjectImage project={p} className="h-full w-full object-cover object-top transition-transform duration-[1.4s] ease-expo group-hover:scale-[1.05]" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 md:p-8">
          <div>
            <h3 className="t-wide text-[clamp(2rem,4.8vw,5rem)] text-bone">{p.title}</h3>
            <p className="mt-3 max-w-[40ch] text-sm text-bone-dim md:text-base">{p.short}</p>
          </div>
          <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-bone text-ink transition-all duration-700 ease-expo group-hover:rotate-45 group-hover:bg-signal md:flex">
            <Arrow className="h-6 w-6" />
          </span>
        </div>
        <span className="absolute right-5 top-5 h-3 w-3 rounded-full" style={{ background: p.accent, boxShadow: `0 0 24px ${p.accent}` }} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {p.stack.slice(0, 5).map((s) => (
          <span key={s} className="chip">{s}</span>
        ))}
      </div>
    </Link>
  )
}

function Showcase({ items }) {
  const mobile = useMedia('(max-width: 900px)')
  const wrap = useRef(null)
  const track = useRef(null)
  const [dist, setDist] = useState(0)
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] })
  const eased = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })
  const x = useTransform(eased, [0, 1], [0, -dist])

  useLayoutEffect(() => {
    if (mobile) return
    const fn = () => setDist(Math.max(0, track.current.scrollWidth - window.innerWidth))
    fn()
    const ro = new ResizeObserver(fn)
    ro.observe(track.current)
    return () => ro.disconnect()
  }, [mobile, items.length])

  if (mobile) {
    return (
      <div className="px-site mt-16 flex flex-col gap-16">
        {items.map((p, i) => (
          <FadeIn key={p.slug}>
            <Panel p={p} i={i} total={items.length} progress={scrollYProgress} mobile />
          </FadeIn>
        ))}
      </div>
    )
  }

  return (
    <div ref={wrap} className="relative mt-10" style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div ref={track} style={{ x }} className="px-site flex items-center gap-[4vw] will-change-transform">
          <div className="flex h-[74vh] w-[24vw] shrink-0 flex-col justify-between">
            <p className="label">Featured — {items.length} flagships</p>
            <div>
              <p className="t-serif text-[clamp(2.4rem,4vw,4rem)] leading-[1] text-bone">
                Keep scrolling,<br />the work moves <span className="text-signal">sideways</span>.
              </p>
              <div className="mt-8 flex items-center gap-3 text-mute">
                <span className="h-px w-16 bg-line" />
                <span className="label">Scroll →</span>
              </div>
            </div>
          </div>
          {items.map((p, i) => (
            <Panel key={p.slug} p={p} i={i} total={items.length} progress={scrollYProgress} />
          ))}
          <div className="w-[6vw] shrink-0" />
        </motion.div>
        <div className="px-site absolute inset-x-0 bottom-8 flex items-center gap-4">
          <span className="label">Progress</span>
          <div className="h-px flex-1 bg-line">
            <motion.div style={{ scaleX: eased }} className="h-px origin-left bg-signal" />
          </div>
        </div>
      </div>
    </div>
  )
}

const FILTERS = ['All', 'AI/ML', 'Full Stack', 'Frontend', 'Mobile', 'Quantum']

function ProjectIndex() {
  const [filter, setFilter] = useState('All')
  const fine = useMedia('(pointer: fine)')
  const gl = useMemo(() => hasWebGL(), [])
  const list = projects.filter((p) => filter === 'All' || p.category === filter)
  const listRef = useRef(null)

  // never leave the floating preview behind when the list scrolls away
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) preview.active = false
    })
    io.observe(listRef.current)
    return () => {
      io.disconnect()
      preview.active = false
    }
  }, [])

  return (
    <div className="px-site mt-28 md:mt-40">
      <div className="mb-10 flex flex-col justify-between gap-8 md:mb-14 md:flex-row md:items-end">
        <Reveal text="The full *index*" className="t-wide text-[clamp(2.4rem,6vw,6rem)]" />
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
          {FILTERS.map((f) => {
            const count = f === 'All' ? projects.length : projects.filter((p) => p.category === f).length
            const on = filter === f
            return (
              <button
                key={f}
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(f)}
                className={`relative rounded-full border px-4 py-2 text-sm transition-colors duration-500 ${on ? 'border-bone text-ink' : 'border-line text-bone-dim hover:border-bone/50 hover:text-bone'}`}
              >
                {on && <motion.span layoutId="filter-pill" className="absolute inset-0 -z-0 rounded-full bg-bone" transition={{ duration: 0.6, ease: EASE }} />}
                <span className="relative">{f}<sup className="ml-1 font-mono text-[9px]">{count}</sup></span>
              </button>
            )
          })}
        </div>
      </div>

      <ul ref={listRef} className="idx border-b border-line" onPointerLeave={() => (preview.active = false)}>
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((p) => {
            const gi = projects.indexOf(p)
            return (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="idx-row border-t border-line"
              >
                <Link
                  to={`/work/${p.slug}`}
                  data-cursor="View"
                  onPointerEnter={() => {
                    preview.index = gi
                    preview.active = true
                  }}
                  onPointerLeave={() => (preview.active = false)}
                  onClick={() => (preview.active = false)}
                  className="group relative grid grid-cols-12 items-center gap-x-4 gap-y-3 py-6 md:py-8"
                >
                  <span className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-bone/[0.035] transition-transform duration-700 ease-expo group-hover:scale-y-100" />
                  <span className="col-span-2 font-mono text-xs text-mute md:col-span-1">{String(gi + 1).padStart(2, '0')}</span>
                  <span className="col-span-10 flex items-center gap-4 md:col-span-6">
                    <span className="h-2 w-2 shrink-0 scale-0 rounded-full transition-transform duration-500 ease-expo group-hover:scale-100" style={{ background: p.accent }} />
                    <span className="t-wide -ml-6 text-[clamp(1.7rem,4.2vw,4.2rem)] transition-transform duration-700 ease-expo group-hover:translate-x-6">{p.title}</span>
                  </span>
                  <span className="col-span-10 col-start-3 text-sm text-bone-dim md:col-span-3 md:col-start-auto">{p.short}</span>
                  <span className="col-span-12 flex items-center justify-between gap-3 md:col-span-2 md:justify-end">
                    <span className="chip">{p.category}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-all duration-700 ease-expo group-hover:rotate-45 group-hover:border-signal group-hover:bg-signal group-hover:text-ink">
                      <Arrow className="h-4 w-4" />
                    </span>
                  </span>
                  {!fine && (
                    <span className="col-span-12 mt-2 block aspect-[16/9] overflow-hidden rounded-xl border border-line">
                      <ProjectImage project={p} className="h-full w-full object-cover object-top" />
                    </span>
                  )}
                </Link>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>

      {fine && gl && (
        <GLBoundary>
          <Suspense fallback={null}>
            <HoverPreview items={projects} />
          </Suspense>
        </GLBoundary>
      )}
    </div>
  )
}

export default function Work() {
  const featured = projects.filter((p) => p.featured)
  return (
    <section id="work" data-shape="2" className="relative py-28 md:py-44">
      <div className="px-site">
        <SectionLabel n="02" label="Selected work" right={`${projects.length} projects`} />
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal text="Selected *work*" className="t-wide text-[clamp(3.2rem,11vw,12rem)]" />
          <FadeIn className="max-w-[34ch] text-bone-dim md:pb-4">
            AI agents, real-time platforms, commerce, quantum and 3D. The pieces that taught me the most, and the ones I'm proudest of.
          </FadeIn>
        </div>
      </div>
      <Showcase items={featured} />
      <ProjectIndex />
    </section>
  )
}
