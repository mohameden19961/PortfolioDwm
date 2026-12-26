import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { highlight, queryWords, search } from '../data/search'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

function Glass() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" />
    </svg>
  )
}

function Marked({ text, words }: { text: string; words: string[] }) {
  return highlight(text, words).map((part, i) => (part.hit ? <mark key={i}>{part.text}</mark> : part.text))
}

/**
 * Recherche dans le site : les résultats changent à chaque lettre, sans bouton ni changement de page.
 * Grand écran : une case dans l'espace libre entre le nom et le menu. Plus petit : une loupe, qui ouvre la case sur toute la barre.
 */
export function Search({ onOpen }: { onOpen: () => void }) {
  const { t, to, lang } = useLang()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const box = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const glass = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)

  const words = queryWords(query)
  const results = open ? search(query, lang) : []

  const show = () => {
    onOpen()
    // Le clavier du téléphone ne s'ouvre que si la case reçoit le focus pendant l'appui : elle doit déjà être affichée.
    flushSync(() => setOpen(true))
    input.current?.focus()
  }
  const close = () => {
    setOpen(false)
    setQuery('')
  }
  const leave = () => {
    close()
    // La loupe n'est affichée que sur petit écran ; ailleurs, le focus revient dans la case.
    ;(glass.current?.offsetParent ? glass : input).current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    // Hauteur vraiment visible : le clavier du téléphone couvre le bas de l'écran.
    const view = window.visualViewport
    const measure = () => { if (view) box.current?.style.setProperty('--vue', `${Math.round(view.height)}px`) }
    measure()
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    view?.addEventListener('resize', measure)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      view?.removeEventListener('resize', measure)
    }
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault()
      leave()
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const links = [...(list.current?.querySelectorAll('a') ?? [])]
    if (!links.length) return
    e.preventDefault()
    const next = links.indexOf(document.activeElement as HTMLAnchorElement) + (e.key === 'ArrowDown' ? 1 : -1)
    if (next < 0) input.current?.focus()
    else links[Math.min(next, links.length - 1)].focus()
  }

  return (
    <>
      <button ref={glass} type="button" onClick={show} aria-label={t(ui.search)} title={t(ui.search)} aria-expanded={open} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-brume xl:hidden">
        <Glass />
      </button>
      <form
        ref={box}
        role="search"
        onSubmit={(e) => { e.preventDefault(); list.current?.querySelector('a')?.click() }}
        onKeyDown={onKeyDown}
        className={`${open ? 'max-xl:flex' : 'max-xl:hidden'} recherche items-center gap-2 max-xl:absolute max-xl:inset-0 max-xl:z-10 max-xl:bg-fond max-xl:px-[clamp(1rem,4vw,2.5rem)] xl:relative xl:mr-2 xl:w-56`}
      >
        <div className="relative w-full">
          <span className="pointer-events-none absolute inset-y-0 left-0 grid w-11 place-items-center text-discret"><Glass /></span>
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
            onClick={() => setOpen(true)}
            aria-label={t(ui.searchSite)}
            placeholder={t(ui.searchSite)}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            className="h-11 w-full rounded-full border border-colonne bg-fond pr-4 pl-11 text-base placeholder:text-discret placeholder:opacity-100 focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent"
          />
        </div>
        <button type="button" onClick={leave} aria-label={t(ui.closeSearch)} className="flex min-h-11 shrink-0 items-center rounded-full px-3 font-semibold text-accent hover:bg-brume xl:hidden">{t(ui.close)}</button>
        {open && (
          <div className="absolute inset-x-0 top-full max-h-[calc(var(--vue,100dvh)-4.75rem)] overflow-y-auto overscroll-contain border-b border-trait bg-fond px-[clamp(.25rem,calc(4vw-.75rem),1.75rem)] py-2 shadow-xl xl:right-auto xl:mt-2 xl:w-[27rem] xl:rounded-xl xl:border xl:px-2">
            {results.length > 0 && (
              <ul ref={list}>
                {results.map(({ entry, title, detail, href }) => {
                  const inside = href.startsWith('/') && !href.endsWith('.pdf')
                  const [page, id] = href.split('#')
                  const body = (
                    <>
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="font-semibold"><Marked text={title} words={words} />{!inside && <><span aria-hidden="true"> ↗</span><span className="sr-only"> {t(ui.newTab)}</span></>}</span>
                        <span className="shrink-0 text-[.9375rem] text-discret">{t(entry.kind)}</span>
                      </span>
                      <span className="line-clamp-2 text-[.9375rem] leading-snug text-discret"><Marked text={detail} words={words} /></span>
                    </>
                  )
                  const look = 'block min-h-11 rounded-lg px-3 py-2.5'
                  return (
                    <li key={href + title}>
                      {inside
                        ? <Link to={to(page) + (id ? `#${id}` : '')} state={{ found: true }} onClick={close} className={look}>{body}</Link>
                        // Fermer tout de suite enlèverait le lien avant que le navigateur l'ouvre.
                        : <a href={href} target="_blank" rel="noreferrer" onClick={() => setTimeout(close)} className={look}>{body}</a>}
                    </li>
                  )
                })}
              </ul>
            )}
            {results.length === 0 && (
              <div className="px-3 py-2">
                {words.length > 0 && <p className="mb-1 font-semibold break-words">{t(ui.noResult)} {lang === 'fr' ? `«\u00a0${query.trim()}\u00a0»` : `“${query.trim()}”`}</p>}
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-discret">{t(ui.tryWords)}</span>
                  {ui.searchIdeas[lang].map((idea) => (
                    <button key={idea} type="button" onClick={() => { setQuery(idea); input.current?.focus() }} className="min-h-11 rounded-full border border-trait px-4 font-semibold text-accent hover:border-accent">{idea}</button>
                  ))}
                </p>
              </div>
            )}
          </div>
        )}
        <span role="status" className="sr-only">{open && words.length > 0 && (results.length ? `${results.length} ${t(results.length > 1 ? ui.results : ui.result1)}` : `${t(ui.noResult)} ${query.trim()}`)}</span>
      </form>
    </>
  )
}
