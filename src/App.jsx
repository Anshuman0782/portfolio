import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Nav from './components/Nav'
import Cursor from './components/Cursor'
import Loader from './components/Loader'
import Home from './pages/Home'
import Project from './pages/Project'
import NotFound from './pages/NotFound'
import { field, hasWebGL, shock } from './lib/store'
import { initLenis, scrollTop } from './lib/lenis'
import { GLBoundary, ReadyCtx } from './lib/context'

const SignalField = lazy(() => import('./three/SignalField'))


const CURTAIN = [0.76, 0, 0.24, 1]

function Page({ children }) {
  return (
    <>
      {children}
      {/* enter: curtain lifts off the new page */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-[65] origin-top bg-ink-3"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.85, ease: CURTAIN, delay: 0.05 } }}
        exit={{ scaleY: 0 }}
      />
      {/* exit: curtain rises over the old page */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-[65] origin-bottom bg-ink-3"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1, transition: { duration: 0.65, ease: CURTAIN } }}
      >
        <div className="absolute inset-x-0 top-0 h-[2px] bg-signal" />
      </motion.div>
    </>
  )
}

function Shell() {
  const location = useLocation()
  const [ready, setReady] = useState(false)
  const [loaderGone, setLoaderGone] = useState(false)
  const [webgl] = useState(hasWebGL)

  useEffect(() => {
    initLenis()
    const move = (e) => {
      field.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      field.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const down = (e) => {
      if (e.target.closest?.('input, textarea, select')) return
      shock((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true })
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
    }
  }, [])

  const onReady = useCallback(() => {
    field.ready = true
    setReady(true)
  }, [])
  const onDone = useCallback(() => setLoaderGone(true), [])

  return (
    <ReadyCtx.Provider value={ready}>
      {!loaderGone && <Loader onReady={onReady} onDone={onDone} />}
      {webgl && (
        <GLBoundary>
          <Suspense fallback={null}>
            <SignalField />
          </Suspense>
        </GLBoundary>
      )}
      <Cursor />
      <Nav />
      <AnimatePresence mode="wait" onExitComplete={() => scrollTop(true)}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/work/:slug" element={<Page><Project /></Page>} />
          <Route path="*" element={<Page><NotFound /></Page>} />
        </Routes>
      </AnimatePresence>
      <div className="grain" aria-hidden="true" />
    </ReadyCtx.Provider>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}
