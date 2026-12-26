import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { projects } from '../data/portfolioData'
import { EASE, FadeIn, Reveal } from '../components/Reveal'
import { ProjectImage } from '../components/Cover'
import Footer from '../components/Footer'
import Magnetic from '../components/Magnetic'
import { field } from '../lib/store'

// Lead visual that tilts toward the pointer and settles as you scroll.
function Lead({ p }) {
  const ref = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 20 })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.86, 1])
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%'])
  const y2 = useTransform(scrollYProgress, [0, 1], ['8%', '-8%'])
  const mobileFirst = p.images[0]?.kind === 'mobile'

  return (
    <div className="[perspective:1400px]">
      <motion.div
        ref={ref}
        style={{ scale, rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => {
          const r = ref.current.getBoundingClientRect()
          mx.set((e.clientX - r.left) / r.width - 0.5)
          my.set((e.clientY - r.top) / r.height - 0.5)
        }}
        onPointerLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-line bg-ink-3 md:aspect-[16/8.5]"
      >
        {mobileFirst ? (
          <div className="absolute inset-0 flex items-center justify-center gap-[3%] p-[4%]" style={{ background: `radial-gradient(circle at 70% 20%, ${p.accent}55, transparent 60%)` }}>
            {p.images.slice(0, 3).map((im, i) => (
              <motion.img
                key={im.src}
                src={im.src}
                alt={`${p.title} screen ${i + 1}`}
                className="h-full w-auto rounded-[1.4rem] border border-line object-cover shadow-2xl"
                style={{ y: i === 1 ? y2 : y }}
              />
            ))}
          </div>
        ) : (
          <motion.div style={{ y, scale: 1.12 }} className="absolute inset-0">
            <ProjectImage project={p} className="h-full w-full object-cover object-top" loading="eager" />
          </motion.div>
        )}
      </motion.div>
    </div>
  )
}

function Shot({ im, p, i }) {
  return (
    <motion.figure
      initial={{ clipPath: 'inset(12% 12% 12% 12% round 24px)', opacity: 0 }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 24px)', opacity: 1 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.3, ease: EASE }}
      className={`overflow-hidden rounded-[1.5rem] border border-line bg-ink-3 ${im.kind === 'mobile' ? '' : 'w-full'}`}
    >
      <img src={im.src} alt={`${p.title} screenshot ${i + 1}`} loading="lazy" className="h-full w-full object-cover" />
    </motion.figure>
  )
}

export default function Project() {
  const { slug } = useParams()
  const idx = projects.findIndex((p) => p.slug === slug)
  const p = projects[idx]

  useEffect(() => {
    field.target = 6
    if (p) document.title = `${p.title} — Anshuman Sarkar`
    return () => {
      document.title = 'Anshuman Sarkar — Full-Stack Developer & AI/ML Engineer'
    }
  }, [p])

  if (!p) return <Navigate to="/404" replace />
  const next = projects[(idx + 1) % projects.length]
  const desktop = p.images.slice(1).filter((im) => im.kind === 'desktop')
  const mobile = p.images.filter((im, i) => im.kind === 'mobile' && !(i < 3 && p.images[0]?.kind === 'mobile'))

  const meta = [
    ['Category', p.category],
    ['Platform', p.platform],
    ...(p.year ? [['Year', p.year]] : []),
    ['Stack', p.stack.slice(0, 4).join(', ')],
  ]

  return (
    <main className="pt-28 md:pt-36">
      <div className="px-site">
        <FadeIn y={10} className="mb-10 flex items-center justify-between md:mb-16">
          <Link to="/#work" className="group flex items-center gap-3 text-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line transition-colors group-hover:border-bone">←</span>
            <span className="roll"><span>All work</span><span aria-hidden="true">All work</span></span>
          </Link>
          <span className="label">Project {String(idx + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
        </FadeIn>

        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full" style={{ background: p.accent, boxShadow: `0 0 20px ${p.accent}` }} />
          <span className="label text-bone">{p.category}</span>
        </div>
        <Reveal as="h1" text={p.title} className="t-wide mt-5 max-w-[14ch] text-[clamp(3rem,9vw,10rem)]" delay={0.3} />
        <FadeIn delay={0.5} className="t-serif mt-6 max-w-[30ch] text-[clamp(1.5rem,2.6vw,2.4rem)] leading-tight text-bone-dim">
          {p.short}
        </FadeIn>

        <FadeIn delay={0.6} className="mt-14 grid grid-cols-2 border-t border-line md:grid-cols-5">
          {meta.map(([k, v]) => (
            <div key={k} className="border-b border-line py-5 pr-4 md:border-b-0">
              <p className="label mb-2">{k}</p>
              <p className="text-sm text-bone">{v}</p>
            </div>
          ))}
          <div className="col-span-2 flex items-center gap-3 py-5 md:col-span-1 md:justify-end">
            {p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn-pill border-signal bg-signal !py-2.5 !text-ink before:!bg-bone">Live ↗</a>
            )}
            {p.githubUrl && (
              <a href={p.githubUrl} target="_blank" rel="noreferrer" className="btn-pill !py-2.5">Code ↗</a>
            )}
            {!p.liveUrl && !p.githubUrl && <span className="label">Private / on request</span>}
          </div>
        </FadeIn>
      </div>

      <div className="px-site mt-12 md:mt-16">
        <Lead p={p} />
      </div>

      <section className="px-site mt-24 grid grid-cols-1 gap-10 md:mt-40 md:grid-cols-12">
        <FadeIn className="md:col-span-3">
          <p className="label">(01) Overview</p>
        </FadeIn>
        <FadeIn className="md:col-span-8 md:col-start-5">
          <p className="text-[clamp(1.35rem,2.3vw,2.1rem)] leading-[1.35] tracking-tight text-bone">{p.description}</p>
        </FadeIn>
      </section>

      <section className="px-site mt-24 grid grid-cols-1 gap-10 md:mt-32 md:grid-cols-12">
        <FadeIn className="md:col-span-3">
          <p className="label">(02) What it does</p>
        </FadeIn>
        <ol className="md:col-span-8 md:col-start-5">
          {p.highlights.map((h, i) => (
            <FadeIn as="li" key={h} delay={i * 0.06} className="group grid grid-cols-12 items-baseline gap-4 border-t border-line py-6 last:border-b">
              <span className="col-span-2 font-mono text-xs text-mute transition-colors group-hover:text-signal">{String(i + 1).padStart(2, '0')}</span>
              <span className="col-span-10 text-lg transition-transform duration-700 ease-expo group-hover:translate-x-2 md:text-xl">{h}</span>
            </FadeIn>
          ))}
        </ol>
      </section>

      <section className="px-site mt-24 grid grid-cols-1 gap-10 md:mt-32 md:grid-cols-12">
        <FadeIn className="md:col-span-3">
          <p className="label">(03) Built with</p>
        </FadeIn>
        <FadeIn className="flex flex-wrap gap-3 md:col-span-8 md:col-start-5">
          {p.stack.map((s) => (
            <span key={s} className="rounded-full border border-line px-5 py-2.5 text-base text-bone transition-colors hover:border-signal hover:text-signal">{s}</span>
          ))}
        </FadeIn>
      </section>

      {(desktop.length > 0 || mobile.length > 0) && (
        <section className="px-site mt-24 md:mt-36">
          <FadeIn className="mb-10 flex items-center gap-4">
            <span className="label">(04) Gallery</span>
            <span className="h-px flex-1 bg-line" />
          </FadeIn>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
            {desktop.map((im, i) => (
              <div key={im.src} className={i % 3 === 0 ? 'md:col-span-2' : ''}>
                <Shot im={im} p={p} i={i + 1} />
              </div>
            ))}
          </div>
          {mobile.length > 0 && (
            <div className="mt-6 flex snap-x gap-5 overflow-x-auto pb-4 md:justify-center md:overflow-visible">
              {mobile.map((im, i) => (
                <div key={im.src} className="w-[62vw] shrink-0 snap-center sm:w-[260px]">
                  <Shot im={im} p={p} i={i} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-32 border-t border-line md:mt-48">
        <Link to={`/work/${next.slug}`} className="px-site group relative block overflow-hidden py-16 md:py-24" data-cursor="Next">
          <span className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-[900ms] ease-quart group-hover:scale-y-100" />
          <span className="relative flex items-end justify-between gap-6">
            <span>
              <span className="label mb-4 block transition-colors group-hover:text-ink">Next project</span>
              <span className="t-wide block text-[clamp(2.6rem,9vw,9rem)] transition-colors duration-500 group-hover:text-ink">{next.title}</span>
            </span>
            <Magnetic>
              <span className="hidden h-24 w-24 items-center justify-center rounded-full border border-line text-3xl transition-all duration-700 group-hover:border-ink group-hover:text-ink md:flex">→</span>
            </Magnetic>
          </span>
        </Link>
      </section>
      <Footer />
    </main>
  )
}
