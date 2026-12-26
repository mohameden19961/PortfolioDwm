import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import { Footer } from './components/Contact'
import { Header } from './components/Header'
import { useHead } from './head'
import { splitPath } from './i18n'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProjectPage } from './pages/ProjectPage'

/** Après un changement de page : va à l'ancre ou en haut, et place le focus pour les lecteurs d'écran. */
function useArrival(main: React.RefObject<HTMLElement | null>) {
  const { pathname, hash, key, state } = useLocation()
  const how = useNavigationType()
  const previous = useRef(pathname)
  useEffect(() => {
    const samePage = splitPath(previous.current).path === splitPath(pathname).path
    const moved = previous.current !== pathname
    previous.current = pathname
    const target = hash && document.getElementById(hash.slice(1))
    // Résultat de recherche : l'élément exact arrive au milieu de l'écran, se colore un instant et reçoit le focus.
    const found = target && state?.found && how !== 'POP' && target.tagName !== 'SECTION'
    const narrow = !matchMedia('(min-width: 64rem)').matches
    // Sous 1024 px, une étape du parcours se range juste sous l'horloge, qui montre alors sa date.
    const underClock = target && target.matches('.etape-parcours') && narrow
    // Et un certificat passe en tête de sa liste, juste sous la file : on montre la file.
    const pile = target && target.matches('.certificat') && narrow ? document.querySelector('.pile') : null
    if (target) (pile ?? target).scrollIntoView({ behavior: moved && !samePage ? 'instant' : undefined, block: found && !underClock && !pile && target.offsetHeight < innerHeight * 0.6 ? 'center' : 'start' })
    else if (moved && !samePage) scrollTo({ top: 0, behavior: 'instant' })
    // Clic sur le nom depuis l'accueil : remonte en haut. « Retour » (POP) garde la place mémorisée par le navigateur.
    else if (!moved && !hash && how !== 'POP') scrollTo({ top: 0 })
    if (moved && !samePage) main.current?.focus({ preventScroll: true })
    if (!target || !state?.found || how === 'POP') return
    target.setAttribute('tabindex', '-1')
    target.setAttribute('data-cible', '')
    target.focus({ preventScroll: true })
    if (!found) return
    target.classList.add('trouve')
    const timer = setTimeout(() => target.classList.remove('trouve'), 2600)
    return () => {
      clearTimeout(timer)
      target.classList.remove('trouve')
    }
  }, [pathname, hash, key, how, state, main])
}

export function App() {
  const main = useRef<HTMLElement>(null)
  useHead()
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
