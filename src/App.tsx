import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { Footer } from './components/Contact'
import { Header } from './components/Header'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProjectPage } from './pages/ProjectPage'

/** Après un changement de page : va à l'ancre ou en haut, et place le focus pour les lecteurs d'écran. */
function useArrival(main: React.RefObject<HTMLElement | null>) {
  const { pathname, hash, key } = useLocation()
  const previous = useRef(pathname)
  useEffect(() => {
    const strip = (p: string) => p.replace(/^\/fr(?=\/|$)/, '') || '/'
    const samePage = strip(previous.current) === strip(pathname)
    const moved = previous.current !== pathname
    previous.current = pathname
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView(moved && !samePage ? { behavior: 'instant' } : undefined)
    else if (moved && !samePage) scrollTo({ top: 0, behavior: 'instant' })
    if (moved && !samePage) main.current?.focus({ preventScroll: true })
  }, [pathname, hash, key, main])
}

export function App() {
  const main = useRef<HTMLElement>(null)
  useArrival(main)
  return (
    <>
      <Header />
      <main id="main" ref={main} tabIndex={-1}>
        <Routes>
          {['/', '/fr'].map((base) => (
            <Route key={base} path={base}>
              <Route index element={<Home />} />
              <Route path="projects/:slug" element={<ProjectPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          ))}
        </Routes>
      </main>
      <Footer />
    </>
  )
}
