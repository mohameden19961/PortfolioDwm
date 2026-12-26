import { Link } from 'react-router'
import { projects } from '../data/projects'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Richat } from './Richat'

/** La route brodée relie les étapes dans l'ordre des projets. */
const route = projects
  .map((p, i) => {
    if (i === 0) return `M${p.stop.x} ${p.stop.y}`
    const a = projects[i - 1].stop
    const b = p.stop
    // Virage léger : le point de contrôle est décalé perpendiculairement au trajet.
    const cx = (a.x + b.x) / 2 - (b.y - a.y) * 0.22
    const cy = (a.y + b.y) / 2 + (b.x - a.x) * 0.22
    return `Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y}`
  })
  .join(' ')

export function HeroMap() {
  const { t, to } = useLang()
  return (
    <nav aria-label={t(ui.projects)} className="relative aspect-square w-full">
      <Richat animated className="absolute -top-[9%] -left-[7%] w-[118%] max-w-none" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true" focusable="false">
        <path d={route} fill="none" stroke="var(--fond)" strokeWidth="1.5" strokeLinecap="round" opacity=".85" />
        <path d={route} fill="none" stroke="var(--or)" strokeWidth=".65" strokeLinecap="round" strokeDasharray="1.7 1.5" />
      </svg>
      <ol>
        {projects.map((p, i) => (
          <li key={p.slug} className="absolute" style={{ left: `${p.stop.x}%`, top: `${p.stop.y}%` }}>
            <Link
              to={to(`/projects/${p.slug}`)}
              className="etape group absolute -top-6 -left-3 flex min-h-12 items-center gap-2 pr-1 whitespace-nowrap"
              style={{ animationDelay: `${500 + i * 70}ms` }}
            >
              <span aria-hidden="true" className="size-6 shrink-0 rounded-full border-[5px] border-or bg-fond transition-transform group-hover:scale-125" />
              <span className="rounded-full bg-fond px-3 py-1.5 text-[.9375rem] leading-tight font-semibold shadow-[0_2px_10px_rgb(10_27_56/.18)] group-hover:bg-texte group-hover:text-fond sm:text-base">
                {p.name}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
