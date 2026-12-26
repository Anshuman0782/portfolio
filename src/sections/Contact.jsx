import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { personalInfo, socialLinks } from '../data/portfolioData'
import { EASE, FadeIn, Reveal, SectionLabel } from '../components/Reveal'
import Magnetic from '../components/Magnetic'

function Field({ label, as = 'input', value, onChange, error, ...rest }) {
  const Tag = as
  const filled = value.length > 0
  return (
    <label className="group relative block border-b border-line pb-2 pt-7 transition-colors focus-within:border-bone">
      <span className={`pointer-events-none absolute left-0 transition-all duration-500 ease-expo ${filled ? 'top-0 text-[11px] uppercase tracking-[0.14em] text-mute' : 'top-7 text-lg text-bone-dim group-focus-within:top-0 group-focus-within:text-[11px] group-focus-within:uppercase group-focus-within:tracking-[0.14em] group-focus-within:text-mute'}`}>
        {label}
      </span>
      <Tag
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none bg-transparent text-lg text-bone outline-none"
        {...rest}
      />
      {error && <span className="absolute -bottom-5 right-0 font-mono text-[10px] uppercase tracking-[0.1em] text-signal">{error}</span>}
    </label>
  )
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [copied, setCopied] = useState(false)

  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }))
  }

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!form.name.trim()) err.name = 'Required'
    if (!/\S+@\S+\.\S+/.test(form.email)) err.email = 'Valid email please'
    if (!form.message.trim()) err.message = 'Required'
    setErrors(err)
    if (Object.keys(err).length) return
    const subject = encodeURIComponent(`Project enquiry from ${form.name}`)
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`)
    window.location.href = `mailto:${personalInfo.email}?subject=${subject}&body=${body}`
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <section id="contact" data-shape="5" className="px-site relative pb-20 pt-28 md:pt-44">
      <SectionLabel n="05" label="Contact" right={personalInfo.availability} />

      <div className="relative">
        <h2 className="t-wide text-[clamp(3rem,11.5vw,13rem)]" aria-label="Let's build something that ships.">
          <Reveal as="span" text="Let's build" className="block" />
          <Reveal as="span" text="*something*" className="block pl-[8vw] !font-normal" italicClass="t-serif text-signal tracking-[-0.03em]" delay={0.1} />
          <Reveal as="span" text="that ships." className="block" delay={0.2} />
        </h2>
        <div className="mt-10 md:absolute md:right-[4vw] md:top-[38%] md:mt-0">
          <Magnetic strength={0.4}>
            <a
              href={`mailto:${personalInfo.email}?subject=${encodeURIComponent('Hello Anshuman')}`}
              className="group relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-signal text-ink md:h-48 md:w-48"
              data-cursor="Write"
            >
              <span className="absolute inset-0 translate-y-full rounded-full bg-bone transition-transform duration-700 ease-expo group-hover:translate-y-0" />
              <span className="relative text-center text-sm font-medium md:text-base">
                Start a<br />project →
              </span>
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="mt-24 grid grid-cols-1 gap-16 md:mt-32 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <FadeIn>
            <p className="label mb-4">Email</p>
            <div className="flex flex-wrap items-center gap-4">
              <a href={`mailto:${personalInfo.email}`} className="link-u break-all text-[clamp(1.25rem,2.2vw,2rem)] tracking-tight">
                {personalInfo.email}
              </a>
              <button onClick={copy} className="relative h-9 overflow-hidden rounded-full border border-line px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-bone-dim hover:border-bone hover:text-bone">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={copied ? 'y' : 'n'} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="block">
                    {copied ? 'Copied ✓' : 'Copy'}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </FadeIn>

          <FadeIn className="mt-14">
            <p className="label mb-2">Elsewhere</p>
            <ul>
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="group flex items-center justify-between border-b border-line py-5">
                    <span className="roll text-2xl">
                      <span>{s.label}</span>
                      <span aria-hidden="true" className="text-signal">{s.label}</span>
                    </span>
                    <span className="flex items-center gap-4 text-sm text-mute">
                      {s.handle}
                      <span className="transition-transform duration-500 ease-expo group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer" className="group flex items-center justify-between border-b border-line py-5">
                  <span className="roll text-2xl">
                    <span>Résumé</span>
                    <span aria-hidden="true" className="text-signal">Résumé</span>
                  </span>
                  <span className="flex items-center gap-4 text-sm text-mute">PDF <span className="transition-transform duration-500 ease-expo group-hover:translate-y-1">↓</span></span>
                </a>
              </li>
            </ul>
          </FadeIn>
        </div>

        <FadeIn as="form" onSubmit={submit} noValidate className="space-y-8 md:col-span-6 md:col-start-7">
          <p className="label">Or write here. It opens in your email app.</p>
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label="Your name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
            <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
          </div>
          <Field label="Tell me about the project" as="textarea" rows={4} value={form.message} onChange={set('message')} error={errors.message} />
          <div className="flex items-center justify-between gap-4 pt-4">
            <span className="text-sm text-mute">Usually replies within 24–48 hours.</span>
            <Magnetic>
              <button type="submit" className="btn-pill border-signal bg-signal !text-ink before:!bg-bone">
                Send message <span aria-hidden="true">→</span>
              </button>
            </Magnetic>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
