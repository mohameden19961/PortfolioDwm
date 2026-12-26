import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Mark } from './Richat'

const LINKS = ['projects', 'awards', 'skills', 'path', 'contact'] as const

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

export function Header() {
  const { t, to, lang, other } = useLang()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* stockage bloqué : le choix vaut pour cette visite */ }
    setDark(!dark)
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
    <header className="sticky top-0 z-20 border-b border-trait bg-fond">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-30 focus:bg-fond focus:px-4 focus:py-3">{t(ui.skip)}</a>
      <div className="page flex min-h-16 items-center gap-2">
        <Link to={to('/')} onClick={() => setOpen(false)} className="mr-auto flex min-h-11 items-center gap-2.5 text-[1.0625rem] font-bold tracking-tight whitespace-nowrap">
          <Mark className="size-6 shrink-0" />
          {profile.name}
        </Link>
        <nav
          id="menu"
          aria-label={t(ui.mainNav)}
          className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col border-b border-trait bg-fond px-4 py-3 lg:static lg:flex lg:flex-row lg:gap-1 lg:border-0 lg:p-0`}
        >
          {LINKS.map((id) => (
            <Link key={id} to={`${to('/')}#${id}`} onClick={() => setOpen(false)} className="flex min-h-12 items-center px-3 font-medium hover:text-accent hover:underline hover:underline-offset-8 lg:min-h-11">
              {t(ui[id])}
            </Link>
          ))}
          <ThemeButton dark={dark} onToggle={toggleTheme} withText className="flex min-h-12 items-center gap-3 px-3 text-left font-medium lg:hidden" />
        </nav>
        <Link to={other} lang={lang === 'fr' ? 'en' : 'fr'} preventScrollReset className="flex min-h-11 items-center rounded-full px-3 font-medium hover:bg-brume">
          <span className="sm:hidden" aria-hidden="true">{lang === 'fr' ? 'EN' : 'FR'}</span>
          <span className="max-sm:sr-only">{t(ui.otherLang)}</span>
        </Link>
        <ThemeButton dark={dark} onToggle={toggleTheme} className="grid size-11 place-items-center rounded-full hover:bg-brume max-lg:hidden" />
        <button ref={button} type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} className="flex min-h-11 items-center rounded-full border-2 border-accent px-4 font-semibold text-accent lg:hidden">
          {t(open ? ui.close : ui.menu)}
        </button>
      </div>
    </header>
  )
}
