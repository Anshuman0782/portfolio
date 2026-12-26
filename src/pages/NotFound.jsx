import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Reveal, FadeIn } from '../components/Reveal'
import { field } from '../lib/store'

export default function NotFound() {
  useEffect(() => {
    field.target = 5
  }, [])
  return (
    <main className="px-site flex min-h-[100svh] flex-col justify-center">
      <p className="label mb-6">(404) Signal lost</p>
      <Reveal as="h1" text="Nothing *here*." className="t-wide text-[clamp(3.5rem,13vw,14rem)]" delay={0.3} />
      <FadeIn delay={0.6} className="mt-10 flex flex-wrap items-center gap-6">
        <p className="max-w-[36ch] text-bone-dim">The page you're after doesn't exist, or it moved while you weren't looking.</p>
        <Link to="/" className="btn-pill">Back home →</Link>
      </FadeIn>
    </main>
  )
}
