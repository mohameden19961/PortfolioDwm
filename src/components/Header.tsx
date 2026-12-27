import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Logo } from './Richat'
import { Search } from './Search'

const LINKS = ['about', 'skills', 'projects', 'awards', 'path', 'contact'] as const
type MenuId = (typeof LINKS)[number]

/** Sections de l'accueil, dans l'ordre, et l'entrée du menu à souligner pendant leur lecture. */
const SECTIONS: [id: string, menu: MenuId][] = [
  ['about', 'about'], ['skills', 'skills'], ['projects', 'projects'], ['github', 'awards'],
  ['awards', 'awards'], ['path', 'path'], ['certificates', 'path'], ['contact', 'contact'],
]

/** Entrée du menu en cours : la dernière section qui a passé le haut de l'écran. Une étude de cas compte comme « Projets ». */
function useCurrent(): MenuId | undefined {
  const { pathname } = useLocation()
  const [current, setCurrent] = useState<MenuId>()
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = innerHeight * 0.4
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      let found: MenuId | undefined = pathname.includes('/projects/') ? 'projects' : undefined
      for (const [id, menu] of SECTIONS) {
        const el = document.getElementById(id)
        if (el && (atEnd || el.getBoundingClientRect().top <= line)) found = menu
      }
      setCurrent(found)
    }
    const ask = () => { frame ||= requestAnimationFrame(update) }
    ask()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  }, [pathname])
  return current
}

/** Le choix clair ou sombre est écrit sur <html>. La page écrite d'avance ne le connaît pas : elle suppose clair. */
const isDark = () => document.documentElement.dataset.theme === 'dark'
function watchTheme(changed: () => void) {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function ThemeButton({ dark, onToggle, className, withText = false }: { dark: boolean; onToggle: () => void; className: string; withText?: boolean }) {
  const { t } = useLang()
  const label = t(dark ? ui.light : ui.dark)
  return (
    <button type="button" onClick={onToggle} aria-label={label} title={withText ? undefined : label} className={className}>
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />}
      </svg>
      {withText && label}
    </button>
  )
}

const [FIRST_NAME, LAST_NAME] = profile.name.split(' ')

export function Header() {
  const { t, to, lang, path, other } = useLang()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const current = useCurrent()
  const dark = useSyncExternalStore(watchTheme, isDark, () => false)
  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* stockage bloqué : le choix vaut pour cette visite */ }
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="entete sticky top-0 z-20 h-16">
      <a href="#main" className="sr-only focus:not-sr-only focus:pointer-events-auto focus:absolute focus:top-3 focus:left-4 focus:z-30 focus:rounded-full focus:bg-fond focus:px-4 focus:py-3">{t(ui.skip)}</a>
      <div className="page">
      <div className="barre">
        <Link to={to('/')} onClick={() => setOpen(false)} className="mr-auto flex min-h-11 items-center gap-2.5 justify-self-start text-[1.0625rem] font-bold tracking-tight whitespace-nowrap">
          <Logo className="size-7 shrink-0" />
          {/* Sur téléphone, le nom est déjà écrit en grand juste dessous : il revient dès qu'on descend. Sur les plus étroits, le prénom seul. */}
          <span className={`transition-opacity ${path === '/' && !current ? 'max-sm:opacity-0' : ''}`}>{FIRST_NAME}<span className="max-[389px]:sr-only"> {LAST_NAME}</span></span>
        </Link>
        <nav
          id="menu"
          aria-label={t(ui.mainNav)}
          className={`${open ? 'flex' : 'hidden'} menu flex-col lg:flex lg:flex-row xl:gap-1.5`}
        >
          {LINKS.map((id) => (
            <Link key={id} to={`${to('/')}#${id}`} onClick={() => setOpen(false)} aria-current={current === id ? 'true' : undefined} className={`lien-menu flex min-h-12 items-center px-3 font-medium lg:min-h-11 ${id === 'contact' ? 'lg:hidden' : ''}`}>
              <span>{t(ui[id])}</span>
            </Link>
          ))}
          <ThemeButton dark={dark} onToggle={toggleTheme} withText className="flex min-h-12 items-center gap-3 px-3 text-left font-medium lg:hidden" />
        </nav>
        <div className="flex items-center justify-self-end">
        <Search onOpen={() => setOpen(false)} />
        <Link to={other} lang={lang === 'fr' ? 'en' : 'fr'} preventScrollReset className="flex min-h-11 items-center rounded-full px-3 font-medium hover:bg-brume">
          <span className="sm:hidden" aria-hidden="true">{lang === 'fr' ? 'EN' : 'FR'}</span>
          <span className="max-sm:sr-only">{t(ui.otherLang)}</span>
        </Link>
        <ThemeButton dark={dark} onToggle={toggleTheme} className="grid size-11 place-items-center rounded-full hover:bg-brume max-lg:hidden" />
        <button ref={button} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="flex min-h-11 items-center rounded-full border-2 border-accent px-3 font-semibold text-accent sm:px-4 lg:hidden">
          {t(open ? ui.close : ui.menu)}
        </button>
        <Link to={`${to('/')}#contact`} aria-current={current === 'contact' ? 'true' : undefined} className="bouton bouton-plein ml-1.5 min-h-11 px-5 py-2 max-lg:hidden">
          {t(ui.contact)}
        </Link>
        </div>
      </div>
      </div>
    </header>
  )
}
