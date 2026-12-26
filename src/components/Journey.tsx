import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { steps, type Step } from '../data/journey'
import { anchor } from '../data/search'
import { ui } from '../data/ui'
import { useLang, type Lang } from '../i18n'
import { ExternalLink } from './ExternalLink'

const FIRST = steps[0].at
const LAST = steps[steps.length - 1].at
const monthName = (month: number, lang: Lang) => new Date(2000, month, 1).toLocaleDateString(lang, { month: 'long' })

/** Sous 1024 px : une étape devient l'étape lue à cette distance sous l'horloge (px), et la course dure RUN ms. */
const UNDER_CLOCK = 110
const RUN = 600

/** Position d'une étape, en mois. */
const toMonths = (at: Step['at']) => at[0] * 12 + at[1] - 1

/**
 * La grande année est une horloge poussée par le défilement (idée reprise de Gravity Lab) :
 * elle s'arrête sur chaque étape pendant la lecture, puis court mois par mois jusqu'à la suivante.
 * Grand écran : la course suit le défilement, dans le grand vide entre deux étapes.
 * Sous 1024 px, les étapes se touchent : la date reste celle de l'étape lue, et la course part d'un coup
 * quand la suivante arrive sous l'horloge. Deux dates différentes ne se lisent donc jamais ensemble.
 */
export function Journey() {
  const { t, to, lang } = useLang()
  const list = useRef<HTMLOListElement>(null)
  const year = useRef<HTMLSpanElement>(null)
  const month = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    const wide = matchMedia('(min-width: 64rem)')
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
      const line = wide.matches ? innerHeight * 0.5 : year.current.parentElement!.getBoundingClientRect().bottom + UNDER_CLOCK
      const tops = items.map((el) => el.getBoundingClientRect().top)
      let i = 0
      while (i < items.length - 1 && tops[i + 1] <= line) i++

      const next = steps[i + 1]
      const here = toMonths(steps[i].at)
      let now = here
      let running = false
      if (wide.matches) {
        const through = next ? (line - tops[i]) / (tops[i + 1] - tops[i]) : 0
        const run = calm.matches ? 0 : Math.min(1, Math.max(0, (through - 0.6) / 0.4))
        if (next) now += (toMonths(next.at) - here) * run
        running = run > 0
        aim = -1
      } else {
        const time = performance.now()
        if (aim === -1 || calm.matches) shown = from = here
        else if (aim !== i) {
          from = shown
          since = time
        }
        aim = i
        const left = from === here ? 0 : Math.max(0, 1 - (time - since) / RUN) ** 3
        now = shown = here + (from - here) * left
        running = left > 0
        if (running) frame = requestAnimationFrame(update)
      }
      const whole = Math.round(now)

      const yearText = String(running ? Math.floor(whole / 12) : steps[i].at[0])
      const monthText = running ? monthName(whole % 12, lang) : t(steps[i].when)
      if (year.current.textContent !== yearText) year.current.textContent = yearText
      if (month.current.textContent !== monthText) month.current.textContent = monthText
      const progress = (now - toMonths(FIRST)) / (toMonths(LAST) - toMonths(FIRST))
      year.current.style.fontWeight = String(Math.round(400 + 500 * progress))
      items.forEach((el, k) => el.toggleAttribute('data-now', k === i))
    }
    const ask = () => { frame ||= requestAnimationFrame(update) }
    update()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  }, [lang, t])

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)] lg:gap-x-12">
      <div
        aria-hidden="true"
        className="sticky top-16 z-10 -mx-4 flex items-baseline gap-4 self-start border-b border-trait bg-fond px-4 py-3 lg:top-[calc(50vh-8rem)] lg:mx-0 lg:block lg:border-0 lg:p-0"
      >
        <span ref={year} className="block text-[clamp(3.25rem,15vw,15rem)] leading-[.9] tracking-[-0.05em] text-accent tabular-nums">{FIRST[0]}</span>
        <span ref={month} className="block text-xl font-semibold first-letter:uppercase lg:mt-4 lg:min-h-10 lg:pl-3 lg:text-3xl">{t(steps[0].when)}</span>
      </div>
      <ol ref={list}>
        {steps.map((s) => (
          <li key={s.title.en} id={anchor('step', s.title.en)} className="etape-parcours scroll-mt-14 lg:scroll-mt-0 py-10 first:pt-8 lg:py-[13vh] lg:first:pt-[6vh]">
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
          </li>
        ))}
      </ol>
    </div>
  )
}
