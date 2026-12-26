import { Link } from 'react-router'
import type { Project } from '../data/projects'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { ExternalLink } from './ExternalLink'
import { Shot } from './Shot'
import { VideoButton } from './Video'

export function ProjectLinks({ project, className = '' }: { project: Project; className?: string }) {
  const { t } = useLang()
  const { site, code, npm } = project.links
  const link = 'inline-flex min-h-11 items-center font-semibold text-accent lien'
  return (
    <div className={`flex flex-wrap items-center gap-x-6 ${className}`}>
      {site && <ExternalLink href={site} className={link}>{t(ui.openSite)}</ExternalLink>}
      {code && <ExternalLink href={code} className={link}>{t(ui.code)}</ExternalLink>}
      {npm && <ExternalLink href={npm} className={link}>{t(ui.npm)}</ExternalLink>}
      {!code && <p className="flex min-h-11 items-center text-discret">{t(ui.privateCode)}</p>}
    </div>
  )
}

/** Toute la carte ouvre l'étude de cas ; les liens externes restent cliquables au-dessus. */
export function ProjectCard({ project, lead = false }: { project: Project; lead?: boolean }) {
  const { t, to } = useLang()
  return (
    <article className={`group relative ${lead ? 'grid items-center gap-x-12 gap-y-6 lg:grid-cols-12' : 'flex flex-col gap-5'}`}>
      <div className={`overflow-hidden rounded-lg ${lead ? 'lg:col-span-8' : ''}`}>
        <Shot
          shot={project.shots[0]}
          sizes={lead ? '(min-width: 1024px) 50rem, 100vw' : '(min-width: 768px) 36rem, 100vw'}
          className={`transition-transform duration-300 group-hover:scale-[1.015] ${lead ? '' : 'aspect-[16/10] object-cover object-left-top'}`}
        />
      </div>
      <div className={lead ? 'lg:col-span-4' : ''}>
        <h3 className={lead ? 'text-[clamp(1.75rem,3vw,2.5rem)]' : 'text-[1.625rem]'}>
          <Link to={to(`/projects/${project.slug}`)} className="after:absolute after:inset-0 group-hover:text-accent">
            {project.name}
          </Link>
        </h3>
        <p className="mt-3 max-w-[46ch] text-lg leading-snug">{t(project.pitch)}</p>
        <p className="mt-4 max-w-[52ch]"><span className="font-semibold">{t(ui.myRole)}{t({ en: ': ', fr: ' : ' })}</span>{t(project.role)}.</p>
        <p className="mt-1 max-w-[52ch] text-discret">{project.tools.slice(0, 4).join(', ')}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-6">
          <VideoButton project={project} className="relative z-10 mr-2 mb-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent pr-5 pl-4 font-semibold text-sur-accent hover:bg-texte hover:text-fond" />
          <span aria-hidden="true" className="inline-flex min-h-11 items-center font-semibold text-accent lien">{t(ui.readCase)}</span>
          <ProjectLinks project={project} className="relative z-10" />
        </div>
      </div>
    </article>
  )
}
