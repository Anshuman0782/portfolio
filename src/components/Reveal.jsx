import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

const EASE = [0.16, 1, 0.3, 1]

// Parse "Selected *work*" — words wrapped in asterisks render in the italic serif.
function tokens(text) {
  let italic = false
  return text.split(/\s+/).filter(Boolean).map((w) => {
    const start = w.startsWith('*')
    const end = w.endsWith('*') || w.endsWith('*.') || w.endsWith('*,')
    if (start) italic = true
    const clean = w.replace(/\*/g, '')
    const t = { w: clean, italic }
    if (end) italic = false
    return t
  })
}

/** Word-by-word masked reveal on enter. */
export function Reveal({ text, as = 'h2', className = '', delay = 0, stagger = 0.045, italicClass = 't-serif text-signal', play, once = true }) {
  const Tag = motion[as]
  const words = tokens(text)
  const animateProps = play === undefined
    ? { initial: 'hidden', whileInView: 'show', viewport: { once, margin: '0px 0px -12% 0px' } }
    : { initial: 'hidden', animate: play ? 'show' : 'hidden' }
  return (
    <Tag className={className} {...animateProps} aria-label={text.replace(/\*/g, '')}>
      {words.map((t, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
          <motion.span
            className={`inline-block will-change-transform ${t.italic ? italicClass : ''}`}
            variants={{
              hidden: { y: '115%', rotate: 4 },
              show: { y: '0%', rotate: 0, transition: { duration: 1.05, ease: EASE, delay: delay + i * stagger } },
            }}
          >
            {t.w}
          </motion.span>
          {i < words.length - 1 && '\u00A0'}
        </span>
      ))}
    </Tag>
  )
}

/** Fade + lift for any block. */
export function FadeIn({ children, className = '', delay = 0, y = 40, as = 'div', ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Words light up one by one as the paragraph scrolls through the viewport. */
export function ScrollWords({ text, className = '' }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = tokens(text)
  return (
    <p ref={ref} className={className} aria-label={text.replace(/\*/g, '')}>
      {words.map((t, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} italic={t.italic}>
          {t.w}
        </Word>
      ))}
    </p>
  )
}

function Word({ children, progress, range, italic }) {
  const opacity = useTransform(progress, range, [0.14, 1])
  const y = useTransform(progress, range, [8, 0])
  return (
    <span aria-hidden="true" className="relative mr-[0.24em] inline-block">
      <motion.span style={{ opacity, y }} className={`inline-block ${italic ? 't-serif text-signal' : ''}`}>
        {children}
      </motion.span>
    </span>
  )
}

/** Section index header: (01) — About ———— */
export function SectionLabel({ n, label, right }) {
  return (
    <FadeIn y={16} className="mb-10 flex items-center gap-4 md:mb-16">
      <span className="label text-bone">({n})</span>
      <span className="label">{label}</span>
      <span className="h-px flex-1 bg-line" />
      {right && <span className="label">{right}</span>}
    </FadeIn>
  )
}

export { EASE }
