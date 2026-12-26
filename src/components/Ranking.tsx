import { useEffect, useRef } from 'react'
import abdy from '../assets/people/abdy-mohameden.webp'
import { github } from '../data/journey'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { formatNumber, useLang, type Lang } from '../i18n'

const TOP = github.ranking[0]
const DURATION = 1300

function rankName(rank: number, lang: Lang) {
  if (lang === 'fr') return rank === 1 ? '1er' : `${rank}e`
  return `${rank}${['st', 'nd', 'rd'][rank - 1] ?? 'th'}`
}

/** Les dix premiers comptes GitHub de Mauritanie, une colonne chacun. La première monte avec le grand nombre. */
export function Ranking({ onCount }: { onCount: (n: number) => void }) {
  const { t, lang } = useLang()
  const root = useRef<HTMLElement>(null)
  const tower = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    const bar = tower.current
    // Déjà visible ou mouvement réduit : tout est affiché sans animation.
    if (!el || !bar || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return
    let frame = 0
    const show = (p: number) => {
      bar.style.clipPath = p < 1 ? `inset(${(1 - p) * 100}% 0 0)` : ''
      onCount(Math.round(TOP * p))
      if (p === 1) el.removeAttribute('data-wait')
    }
    el.setAttribute('data-wait', 'all')
    show(0)
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      seen.disconnect()
      el.setAttribute('data-wait', 'first')
      const start = performance.now() + 500
      const step = (now: number) => {
        const x = Math.min(1, Math.max(0, (now - start) / DURATION))
        show(1 - (1 - x) ** 3)
        if (x < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }, { threshold: 0.3 })
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      show(1)
    }
  }, [onCount])

  return (
    <figure ref={root} className="classement mx-auto w-full max-w-[40rem]">
      <ol className="flex h-[23rem] items-end gap-1.5 border-b-2 border-texte sm:h-[30rem] sm:gap-2.5">
        {github.ranking.map((value, i) => {
          const first = i === 0
          return (
            <li key={value} className={`flex h-full min-w-0 flex-1 flex-col justify-end text-center ${i > 6 ? 'max-sm:hidden' : ''}`}>
              <span className="etiquette flex flex-col items-center pb-1.5" style={{ transitionDelay: first ? undefined : `${(9 - i) * 50 + 200}ms` }}>
                <span className="sr-only">{rankName(i + 1, lang)} : </span>
                {first && <img src={abdy} width={460} height={460} alt={profile.name} loading="lazy" decoding="async" className="mb-1.5 size-12 max-w-none rounded-full border-3 border-accent sm:size-16" />}
                <span className={first ? 'text-lg leading-tight font-extrabold whitespace-nowrap sm:text-xl' : 'text-xs font-semibold whitespace-nowrap text-discret sm:text-sm'}>{formatNumber(value, lang)}</span>
              </span>
              <span
                ref={first ? tower : undefined}
                aria-hidden="true"
                className={`colonne block rounded-t-[4px] ${first ? 'bg-accent' : 'bg-colonne'}`}
                style={{ height: `calc((100% - 6.5rem) * ${value / TOP})`, transitionDelay: `${(9 - i) * 50}ms` }}
              />
            </li>
          )
        })}
      </ol>
      <div aria-hidden="true" className="flex gap-1.5 pt-2 text-center text-sm sm:gap-2.5 sm:text-base">
        {github.ranking.map((value, i) => (
          <span key={value} className={`min-w-0 flex-1 ${i === 0 ? 'font-extrabold' : 'text-discret'} ${i > 6 ? 'max-sm:hidden' : ''}`}>{rankName(i + 1, lang)}</span>
        ))}
      </div>
      <figcaption className="mt-4 text-discret">{t(ui.rankingCaption)}</figcaption>
    </figure>
  )
}
