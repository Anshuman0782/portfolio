import { AnimatePresence, motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'
import Cover from '../components/Cover'
import { useMedia } from '../lib/store'

const host = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export function ProjectLinks({ p, size = 'md', className = '' }) {
  const pad = size === 'sm' ? '!px-3.5 !py-2 text-xs' : '!py-2.5'
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {p.liveUrl && (
        <a href={p.liveUrl} target="_blank" rel="noreferrer" className={`btn-pill ${pad}`} onClick={(e) => e.stopPropagation()}>
          <span className="h-1.5 w-1.5 rounded-full bg-[#3ddc84]" /> Live ↗
        </a>
      )}
      {p.githubUrl && (
        <a href={p.githubUrl} target="_blank" rel="noreferrer" className={`btn-pill ${pad}`} onClick={(e) => e.stopPropagation()}>
          Code ↗
        </a>
      )}
    </div>
  )
}

/* Browser-window or phone mockup that cycles through a project's screenshots */
function Mockup({ p, playing }) {
  const desktop = p.images.filter((im) => im.kind === 'desktop')
  const phones = p.images.filter((im) => im.kind === 'mobile')
  const [i, setI] = useState(0)

  useEffect(() => {
    if (!playing || desktop.length < 2) return
    const id = setInterval(() => setI((v) => (v + 1) % desktop.length), 3200)
    return () => clearInterval(id)
  }, [playing, desktop.length])

  if (!desktop.length && phones.length) {
    return (
      <div className="flex h-full items-center justify-center gap-[4%] px-[6%]">
        {phones.slice(0, 3).map((im, k) => (
          <motion.img
            key={im.src}
            src={im.src}
            alt={`${p.title} screen ${k + 1}`}
            loading="lazy"
            className="max-h-[88%] w-[28%] rounded-[1.4rem] border border-white/10 object-cover shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]"
            animate={playing ? { y: [0, k % 2 ? 10 : -10, 0] } : {}}
            transition={{ duration: 5 + k, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="flex h-full w-full items-center justify-center p-[6%]">
      <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0f] shadow-[0_40px_80px_-30px_rgba(0,0,0,.9)]">
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="mx-auto truncate rounded-md bg-white/5 px-3 py-1 font-mono text-[10px] text-bone-dim">
            {host(p.liveUrl) || `${p.slug}.app`}
          </span>
          {desktop.length > 1 && (
            <span className="flex gap-1">
              {desktop.map((_, k) => (
                <span key={k} className={`h-1 rounded-full transition-all duration-500 ${k === i ? 'w-4 bg-signal' : 'w-1 bg-white/25'}`} />
              ))}
            </span>
          )}
        </div>
        <div className="relative aspect-[16/9.6] overflow-hidden">
          {desktop.length ? (
            <AnimatePresence initial={false}>
              <motion.img
                key={desktop[i].src}
                src={desktop[i].src}
                alt={`${p.title} screenshot ${i + 1}`}
                className="absolute inset-0 h-full w-full object-cover object-top"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: EASE }}
              />
            </AnimatePresence>
          ) : (
            <Cover project={p} className="absolute inset-0 h-full w-full object-cover" />
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Featured: cards that stack as you scroll ---------------- */
function FeatureCard({ p, i, n, progress, stacked }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '-20% 0px' })
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.05])
  const dim = useTransform(progress, [i / n, (i + 1) / n], [0, i === n - 1 ? 0 : 0.55])

  // pointer tilt on the visual
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 18 })
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 18 })

  const card = (
    <motion.article
      ref={ref}
      style={stacked ? { scale, top: `calc(${i * 18}px)`, '--spot': p.accent } : { '--spot': p.accent }}
      className="spotlight relative w-full origin-top overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 md:h-[78vh]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--sx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--sy', `${e.clientY - r.top}px`)
      }}
    >
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(60% 70% at 85% 15%, ${p.accent}33, transparent 70%)` }} />
      <div className="relative grid h-full grid-cols-1 md:grid-cols-12">
        <div className="order-2 flex flex-col justify-between gap-6 p-6 md:order-1 md:col-span-5 md:p-8 lg:p-11">
          <div>
            <h3 className="t-wide text-[clamp(2.2rem,3.7vw,4rem)]">{p.title}</h3>
            <p className="t-serif mt-3 text-[clamp(1.2rem,1.6vw,1.5rem)] leading-snug text-bone-dim">{p.short}</p>
            <ul className="mt-5 space-y-2">
              {p.highlights.slice(0, 2).map((h) => (
                <li key={h} className="flex gap-3 text-sm leading-relaxed text-bone-dim">
                  <span className="mt-[0.6em] h-px w-3 shrink-0 bg-signal" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-5 flex flex-wrap gap-1.5">
              {p.stack.slice(0, 4).map((s) => (
                <span key={s} className="chip !text-[10px]">{s}</span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link to={`/work/${p.slug}`} className="btn-pill border-signal bg-signal !py-2.5 !text-ink before:!bg-bone">Case study →</Link>
              <ProjectLinks p={p} />
            </div>
          </div>
        </div>

        <Link
          to={`/work/${p.slug}`}
          data-cursor="Open"
          className="relative order-1 block aspect-[16/11] [perspective:1200px] md:order-2 md:col-span-7 md:aspect-auto"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            mx.set((e.clientX - r.left) / r.width - 0.5)
            my.set((e.clientY - r.top) / r.height - 0.5)
          }}
          onPointerLeave={() => {
            mx.set(0)
            my.set(0)
          }}
          aria-label={`${p.title} case study`}
        >
          <motion.div style={{ rotateX: rx, rotateY: ry }} className="h-full w-full">
            <Mockup p={p} playing={inView} />
          </motion.div>
        </Link>
      </div>
      {stacked && <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />}
    </motion.article>
  )

  if (!stacked) return <FadeIn>{card}</FadeIn>
  return <div className={`sticky top-[11vh] flex h-[89vh] items-start ${i < n - 1 ? 'mb-[45vh]' : ''}`}>{card}</div>
}

function Featured({ items }) {
  const stacked = useMedia('(min-width: 900px)')
  const wrap = useRef(null)
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] })
  return (
    <div ref={wrap} className={`px-site mt-14 md:mt-20 ${stacked ? '' : 'flex flex-col gap-10'}`}>
      {items.map((p, i) => (
        <FeatureCard key={p.slug} p={p} i={i} n={items.length} progress={scrollYProgress} stacked={stacked} />
      ))}
    </div>
  )
}

/* ---------------- Archive: image-led editorial grid ---------------- */
const SPANS = ['md:col-span-7', 'md:col-span-5', 'md:col-span-5', 'md:col-span-7', 'md:col-span-4', 'md:col-span-4', 'md:col-span-4', 'md:col-span-12']

function Tile({ p, n, span }) {
  const phonesOnly = !p.images.some((im) => im.kind === 'desktop') && p.images.length > 0
  const wide = span.includes('12')
  return (
    <FadeIn className={`group col-span-12 ${span}`}>
      <Link
        to={`/work/${p.slug}`}
        data-cursor="Open"
        className={`relative block overflow-hidden rounded-[1.25rem] border border-line bg-ink-3 ${wide ? 'aspect-[16/9] md:aspect-[21/8]' : 'aspect-[16/11]'}`}
        aria-label={`${p.title} case study`}
      >
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.04]">
          {phonesOnly ? (
            <div className="flex h-full items-end justify-center gap-[4%] px-[8%] pt-[8%]" style={{ background: `radial-gradient(circle at 50% 30%, ${p.accent}55, transparent 65%)` }}>
              {p.images.slice(0, 3).map((im, k) => (
                <img key={im.src} src={im.src} alt="" loading="lazy" className={`w-[26%] rounded-t-[1.2rem] border border-b-0 border-white/10 object-cover object-top shadow-2xl transition-transform duration-[1.2s] ease-expo ${k === 1 ? 'h-[92%] group-hover:-translate-y-3' : 'h-[80%] group-hover:-translate-y-1'}`} />
              ))}
            </div>
          ) : p.images[0] ? (
            <img src={p.images[0].src} alt={`${p.title} screenshot`} loading="lazy" className="h-full w-full object-cover object-top" />
          ) : (
            <Cover project={p} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-100" />
        <span className="absolute bottom-4 right-4 flex h-12 w-12 translate-y-3 items-center justify-center rounded-full bg-signal text-ink opacity-0 transition-all duration-700 ease-expo group-hover:translate-y-0 group-hover:opacity-100">
          ↗
        </span>
      </Link>
      <div className={`mt-5 flex flex-col gap-4 ${wide ? 'md:flex-row md:items-start md:justify-between' : ''}`}>
        <div className="min-w-0">
          <h3 className="text-2xl font-medium tracking-tight md:text-[1.9rem]">
            <Link to={`/work/${p.slug}`} className="link-u">{p.title}</Link>
          </h3>
          <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-bone-dim">{p.short}</p>
        </div>
        <ProjectLinks p={p} size="sm" className="shrink-0" />
      </div>
    </FadeIn>
  )
}

export default function Work() {
  const featured = projects.filter((p) => p.featured)
  const rest = projects.filter((p) => !p.featured)
  return (
    <section id="work" data-shape="2" className="relative py-28 md:py-44">
      <div className="px-site">
        <SectionLabel n="02" label="Selected work" />
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal text="Selected *work*" className="t-wide text-[clamp(3.2rem,11vw,12rem)]" />
          <FadeIn className="max-w-[34ch] text-bone-dim md:pb-4">
            GenAI agents, real-time platforms, commerce, quantum and 3D: the work I'm proudest of, with live links.
          </FadeIn>
        </div>
      </div>

      <Featured items={featured} />

      <div className="px-site mt-32 md:mt-44">
        <div className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
          <Reveal text="More *projects*" className="t-wide text-[clamp(2.4rem,6vw,6rem)]" />
          <FadeIn className="max-w-[32ch] text-bone-dim md:pb-2">Platforms, tools and experiments across AI, web and mobile.</FadeIn>
        </div>
        <div className="grid grid-cols-12 gap-x-6 gap-y-16 md:gap-y-20">
          {rest.map((p, i) => (
            <Tile key={p.slug} p={p} n={featured.length + i + 1} span={SPANS[i % SPANS.length]} />
          ))}
        </div>
      </div>
    </section>
  )
}
