import { useEffect, useRef, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { steps, type Step } from '../data/journey'
import { anchor } from '../data/search'
import { ui } from '../data/ui'
import { useLang, type Lang } from '../i18n'
import { climber, fit } from '../stairs'
import { ExternalLink } from './ExternalLink'

const FIRST = steps[0].at
const LAST = steps[steps.length - 1].at
const monthName = (month: number, lang: Lang) => new Date(2000, month, 1).toLocaleDateString(lang, { month: 'long' })

/** Sous 1024 px : une étape devient l'étape lue à cette distance sous l'horloge (px), et la course dure RUN ms. */
const UNDER_CLOCK = 96
/** Sous 1024 px : air entre l'horloge et la feuille de verre, puis entre son bord et le texte, en px. */
const AROUND = 14
const INSIDE = 22
const RUN = 600

/** Position d'une étape, en mois. */
const toMonths = (at: Step['at']) => at[0] * 12 + at[1] - 1

/**
 * Grand écran : les années montent en escalier, une marche par étape (voir stairs.ts).
 * La grande année est une horloge poussée par le défilement (idée reprise de Gravity Lab) :
 * elle s'arrête sur chaque étape pendant la lecture, puis court mois par mois jusqu'à la suivante.
 * Sous 1024 px, les étapes se touchent : la date reste celle de l'étape lue, et la course part d'un coup
 * quand la suivante arrive sous l'horloge. Deux dates différentes ne se lisent donc jamais ensemble.
 */
export function Journey() {
  const { t, to, lang } = useLang()
  const list = useRef<HTMLOListElement>(null)
  const year = useRef<HTMLSpanElement>(null)
  const month = useRef<HTMLSpanElement>(null)
  const stairs = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const wide = matchMedia('(min-width: 64rem)')
    const climb = climber()
    let frame = 0
    // Course sous 1024 px : étape visée, mois affiché, mois et heure de départ.
    let aim = -1
    let shown = 0
    let from = 0
    let since = 0
    const update = () => {
      frame = 0
      if (!list.current || !year.current || !month.current) return
      const items = [...list.current.children] as HTMLElement[]
      if (wide.matches && stairs.current) {
        aim = -1
        if (climb(items, stairs.current, calm.matches)) frame = requestAnimationFrame(update)
        return
      }
      const line = year.current.parentElement!.getBoundingClientRect().bottom + UNDER_CLOCK
      const tops = items.map((el) => el.getBoundingClientRect().top)
      let i = 0
      while (i < items.length - 1 && tops[i + 1] <= line) i++

      const here = toMonths(steps[i].at)
      const time = performance.now()
      if (aim === -1 || calm.matches) shown = from = here
      else if (aim !== i) {
        from = shown
        since = time
      }
      aim = i
      const left = from === here ? 0 : Math.max(0, 1 - (time - since) / RUN) ** 3
      const now = shown = here + (from - here) * left
      const running = left > 0
      if (running) frame = requestAnimationFrame(update)
      const whole = Math.round(now)

      const yearText = String(running ? Math.floor(whole / 12) : steps[i].at[0])
      const monthText = running ? monthName(whole % 12, lang) : t(steps[i].when)
      if (year.current.textContent !== yearText) year.current.textContent = yearText
      if (month.current.textContent !== monthText) month.current.textContent = monthText
      const progress = (now - toMonths(FIRST)) / (toMonths(LAST) - toMonths(FIRST))
      year.current.style.fontWeight = String(Math.round(400 + 500 * progress))
      items.forEach((el, k) => {
        el.toggleAttribute('data-now', k === i)
        el.toggleAttribute('data-passe', k < i)
      })
    }
    const size = () => {
      if (!list.current || !stairs.current || !year.current || !track.current) return
      const items = [...list.current.children] as HTMLElement[]
      if (wide.matches) return fit(items, stairs.current)
      const clock = year.current.parentElement!.offsetHeight
      const top = 64 + clock + AROUND + INSIDE
      const room = document.documentElement.clientHeight - top - 12
      track.current.style.setProperty('--barre', `${clock}px`)
      items.forEach((item) => {
        const fact = item.firstElementChild as HTMLElement
        // Un texte plus haut que l'écran défile sous le verre jusqu'à sa dernière ligne avant de s'arrêter.
        fact.style.setProperty('--colle', `${Math.min(top, top + room - fact.offsetHeight)}px`)
      })
    }
    const ask = () => { frame ||= requestAnimationFrame(update) }
    const resize = () => { size(); ask() }
    size()
    update()
    let gone = false
    document.fonts.ready.then(() => { if (!gone) resize() })
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', resize)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      removeEventListener('scroll', ask)
      removeEventListener('resize', resize)
    }
  }, [lang, t])

  return (
    <div className="parcours">
      <div aria-hidden="true" className="sticky top-16 z-10 -mx-4 flex items-baseline gap-4 border-b border-trait bg-fond px-4 py-3 lg:hidden">
        <span ref={year} className="block text-[clamp(3.25rem,15vw,15rem)] leading-[.9] tracking-[-0.05em] text-accent tabular-nums">{FIRST[0]}</span>
        <span ref={month} className="block text-xl font-semibold whitespace-nowrap text-accent first-letter:uppercase max-[359px]:text-lg">{t(steps[0].when)}</span>
      </div>
      <div ref={stairs} aria-hidden="true" className="escalier max-lg:hidden">
        <div className="montee">
          {steps.map((s, i) => (
            <div key={s.title.en} className="marche" style={{ '--i': i, '--gras': Math.round(400 + (500 * i) / (steps.length - 1)) } as CSSProperties}>
              <span className="quand first-letter:uppercase">{t(s.when)}</span>
              <span className="an">{s.at[0]}</span>
              <span className="an reflet-an">{s.at[0]}</span>
            </div>
          ))}
        </div>
      </div>
      <div ref={track} className="piste">
        <div aria-hidden="true" className="verre" />
      {/* Un lien atteint au clavier amène son étape : sinon il pourrait être encore effacé. */}
      <ol ref={list} onFocus={(e) => { const step = e.target.closest('li'); if (stairs.current?.offsetParent && step && e.target.matches(':focus-visible') && !step.hasAttribute('data-now')) requestAnimationFrame(() => step.scrollIntoView()) }}>
        {steps.map((s) => (
          <li key={s.title.en} id={anchor('step', s.title.en)} className="etape-parcours">
            <div className="fait">
            <p className="text-discret">{t(s.dates)}</p>
            <h3 className="mt-2 text-[clamp(1.5rem,2.6vw,2.125rem)]">{t(s.title)}</h3>
            <p className="mt-2 font-semibold">{t(s.place)}</p>
            {s.site && (
              <ExternalLink href={s.site.url} className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-full border border-trait px-4 font-semibold text-accent hover:border-accent">
                {s.site.name}
              </ExternalLink>
            )}
            {s.points?.map((p) => <p key={p.en} className="mt-3 max-w-[56ch]">{t(p)}</p>)}
            {s.projects && (
              <p className="mt-2 flex flex-wrap gap-x-5">
                {s.projects.map((p) => <Link key={p.slug} to={to(`/projects/${p.slug}`)} className="inline-flex min-h-11 items-center font-semibold text-accent lien">{p.name}</Link>)}
              </p>
            )}
            {s.open && <a href="#contact" className="bouton bouton-plein mt-5">{t(ui.writeToMe)}</a>}
            </div>
          </li>
        ))}
      </ol>
        <div aria-hidden="true" className="verre bombe" />
      </div>
    </div>
  )
}
