import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router'
import { Contact } from '../components/Contact'
import { ProjectLinks } from '../components/ProjectCard'
import { Scene } from '../components/Scene'
import { Shot } from '../components/Shot'
import { SkillList } from '../components/SkillList'
import { StyleGuide } from '../components/StyleGuide'
import { VideoPlayer } from '../components/Video'
import { projects } from '../data/projects'
import { toolIcons } from '../data/tools'
import { ui } from '../data/ui'
import { useLang, type Text } from '../i18n'
import { NotFound } from './NotFound'

export function ProjectPage() {
  const { slug } = useParams()
  const index = projects.findIndex((p) => p.slug === slug)
  return index < 0 ? <NotFound /> : <CaseStudy index={index} />
}

function CaseStudy({ index }: { index: number }) {
  const { t, to } = useLang()
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  const facts: [Text, string][] = [
    [ui.myRole, t(project.role)],
    [ui.context, t(project.context)],
    [ui.when, t(project.when)],
  ]
  const [cover, ...rest] = project.shots
  const others = project.keepCover ? project.shots : rest
  // Deux captures par ligne. Chacune prend une largeur selon sa forme (plus 2 px de bord) : elles ont la même hauteur.
  const rows = others.flatMap((_, i) => i % 2 ? [] : [others.slice(i, i + 2)])
  const h2 = 'text-[clamp(1.625rem,3vw,2.125rem)]'
  const block = 'grid gap-x-12 gap-y-3 border-t border-trait py-9 lg:grid-cols-[18rem_minmax(0,1fr)]'

  return (
    <>
      <article className="pb-20">
        <div className={`scene scene-${project.scene}`}>
          <Scene name={project.scene} />
          <div className="page relative pt-6">
            <Link to={`${to('/')}#projects`} className="inline-flex min-h-11 items-center text-accent lien"><span aria-hidden="true">←&nbsp;</span>{t(ui.allProjects)}</Link>
            <h1 className="mt-4 text-[clamp(2.5rem,7vw,5rem)] leading-none font-extrabold tracking-[-0.035em]">{project.name}</h1>
            <p className="mt-5 max-w-[48ch] text-[clamp(1.2rem,2.2vw,1.5rem)] leading-snug">{t(project.pitch)}</p>
            <ProjectLinks project={project} className="mt-4" />
          </div>
        </div>

        <div className="page">
        <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label.en}><dt className="text-discret">{t(label)}</dt><dd className="mt-0.5 font-semibold">{value}</dd></div>
          ))}
          <div className="sm:col-span-3">
            <dt className="text-discret">{t(ui.tools)}</dt>
            <dd className="mt-1.5"><SkillList columns list={project.tools.map((name) => ({ name: { en: name, fr: name }, icon: toolIcons[name] }))} /></dd>
          </div>
        </dl>
        {project.note && <p className="mt-6 max-w-[70ch] text-discret">{t(project.note)}</p>}

        <div className="mt-10">
          {project.video
            ? (
              <figure>
                <VideoPlayer video={project.video} name={project.name} className="rounded-lg border border-trait" />
                <figcaption className="mt-3 text-discret">{t(project.video.about)}</figcaption>
              </figure>
            )
            : <Shot shot={cover} sizes="(min-width: 1248px) 73rem, 100vw" eager />}
        </div>

        <div className="mt-14">
          <section className={block}><h2 className={h2}>{t(ui.problem)}</h2><p className="max-w-[66ch] text-lg">{t(project.problem)}</p></section>
          <section className={block}>
            <h2 className={h2}>{t(ui.work)}</h2>
            <ul className="grid max-w-[66ch] list-disc gap-3 pl-5 text-lg marker:text-accent">{project.work.map((w) => <li key={w.en}>{t(w)}</li>)}</ul>
          </section>
          {others.length > 0 && (
            <div className="grid gap-6 border-t border-trait py-9">
              {rows.map((row) => (
                <div key={row[0].src} className="flex flex-col items-start gap-6 md:flex-row">
                  {row.map((s) => (
                    <div key={s.src} style={{ '--forme': s.width / s.height } as CSSProperties} className={`w-full md:max-w-none md:min-w-0 md:flex-[var(--forme)_1_2px] ${s.phone ? 'max-w-[17rem]' : ''}`}>
                      <Shot shot={s} sizes={row.length === 1 ? '(min-width: 1248px) 73rem, 100vw' : row.some((r) => r.phone) ? '(min-width: 1248px) 56rem, (min-width: 768px) 76vw, 100vw' : '(min-width: 1248px) 36rem, (min-width: 768px) 50vw, 100vw'} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
          {project.guide && (
            <section id="design" aria-labelledby="design-title" className="border-t border-trait py-9">
              <div className="mb-8 grid gap-x-12 gap-y-3 lg:grid-cols-[18rem_minmax(0,1fr)]">
                <h2 id="design-title" className={h2}>{t(ui.design)}</h2>
                <p className="max-w-[66ch] text-lg">{t(ui.designIntro)}</p>
              </div>
              <StyleGuide />
            </section>
          )}
          <section className={block}><h2 className={h2}>{t(ui.hard)}</h2><p className="max-w-[66ch] text-lg">{t(project.hard)}</p></section>
          <section className={block}><h2 className={h2}>{t(ui.result)}</h2><p className="max-w-[66ch] text-lg">{t(project.result)}</p></section>
          <section className={block}><h2 className={h2}>{t(ui.limits)}</h2><p className="max-w-[66ch] text-lg">{t(project.limits)}</p></section>
        </div>

        <Link to={to(`/projects/${next.slug}`)} className="group mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-2 rounded-lg bg-brume p-7 sm:p-10">
          <span>
            <span className="text-discret">{t(ui.next)}</span>
            <span className="mt-1 block text-[clamp(1.75rem,4vw,2.75rem)] leading-tight font-bold tracking-tight group-hover:text-accent">{next.name}</span>
          </span>
          <span aria-hidden="true" className="text-4xl text-accent transition-transform group-hover:translate-x-1.5">→</span>
        </Link>
        </div>
      </article>
      <Contact />
    </>
  )
}
