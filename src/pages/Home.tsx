import { Link } from 'react-router'
import abdy from '../assets/people/abdy.webp'
import ceremony from '../assets/people/ceremony.webp'
import { ExternalLink } from '../components/ExternalLink'
import { HeroMap } from '../components/HeroMap'
import { ProjectCard } from '../components/ProjectCard'
import { Mark } from '../components/Richat'
import { Contact } from '../components/Contact'
import { alsoLearned, awards, skills, steps } from '../data/journey'
import { profile } from '../data/profile'
import { earlier, projects } from '../data/projects'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { usePageMeta } from '../usePageMeta'

const METALS = { gold: '#c98a12', silver: '#7d8aa0', bronze: '#a9613a' }

function Title({ id, children, intro }: { id: string; children: string; intro?: string }) {
  return (
    <div className="mb-12">
      <h2 id={id} className="text-[clamp(2.25rem,5vw,3.75rem)]">{children}</h2>
      {intro && <p className="mt-3 max-w-[56ch] text-lg text-discret">{intro}</p>}
    </div>
  )
}

function Hero() {
  const { t, lang } = useLang()
  return (
    <section aria-labelledby="name" className="overflow-clip border-b border-trait">
      <div className="page grid items-center gap-x-10 gap-y-10 pt-7 pb-14 sm:pt-12 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:py-14">
        <div className="relative z-10">
          <h1 id="name" className="text-[clamp(2.75rem,8.2vw,6rem)] leading-[.95] font-extrabold tracking-[-0.04em]">{profile.name}</h1>
          <p className="mt-4 text-[clamp(1.25rem,2.4vw,1.75rem)] leading-tight font-semibold text-accent sm:mt-5">{t(profile.role)}</p>
          <p className="mt-4 max-w-[46ch] sm:text-lg">{t(profile.intro)}</p>
          <p className="mt-4 flex max-w-[46ch] items-start gap-3 font-semibold sm:mt-5">
            <Mark className="mt-1 size-5 shrink-0" color="var(--or)" />
            {t(profile.availability)}
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <a href="#projects" className="bouton bouton-plein">{t(ui.seeProjects)}</a>
            <a href={profile.cv[lang]} download className="bouton bouton-vide">{t(ui.downloadCv)}</a>
          </div>
        </div>
        <div>
          <HeroMap />
          <p className="relative z-10 mt-9 max-w-[44ch] text-[.9375rem] lg:mt-12 leading-snug text-discret lg:ml-2">{t(profile.mapNote)}</p>
        </div>
      </div>
    </section>
  )
}

function Projects() {
  const { t } = useLang()
  const [first, ...rest] = projects
  return (
    <section id="projects" aria-labelledby="projects-title" className="page py-20 sm:py-28">
      <Title id="projects-title" intro={t(ui.projectsIntro)}>{t(ui.projects)}</Title>
      <ProjectCard project={first} lead />
      <div className="mt-20 grid gap-x-12 gap-y-16 md:grid-cols-2">
        {rest.map((p) => <ProjectCard key={p.slug} project={p} />)}
      </div>
      <h3 className="mt-24 text-2xl">{t(ui.earlier)}</h3>
      <ul className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-3">
        {earlier.map((e) => (
          <li key={e.name.en} className="border-t-2 border-texte pt-4">
            {e.link
              ? <ExternalLink href={e.link} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent lien">{t(e.name)}</ExternalLink>
              : <p className="flex min-h-11 items-center font-semibold">{t(e.name)}</p>}
            <p className="mt-1 text-discret">{t(e.text)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Awards() {
  const { t } = useLang()
  return (
    <section id="awards" aria-labelledby="awards-title" className="bg-brume">
      <div className="page py-20 sm:py-28">
        <Title id="awards-title" intro={t(ui.awardsIntro)}>{t(ui.awards)}</Title>
        <ul>
          {awards.map((a) => (
            <li key={a.title} className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-x-5 gap-y-1 border-t border-trait py-6 md:grid-cols-[4rem_12rem_minmax(0,1fr)_minmax(0,19rem)] md:gap-x-8">
              <Mark className="size-13 max-md:row-span-3 md:size-16" color={METALS[a.metal]} />
              <p className="text-2xl leading-none font-extrabold tracking-tight md:text-3xl">{t(a.place)}</p>
              <p lang="fr" className="text-lg leading-snug font-semibold">{a.title}</p>
              <p className="text-discret">{t(a.event)}<br />{t(a.detail)}</p>
            </li>
          ))}
        </ul>
        <figure className="mt-10 max-w-4xl">
          <img src={ceremony} width={1080} height={270} alt={t(ui.ceremonyAlt)} loading="lazy" decoding="async" className="h-auto w-full rounded-lg" />
          <figcaption className="mt-3 text-discret">{t(ui.ceremony)}</figcaption>
        </figure>
      </div>
    </section>
  )
}

function Skills() {
  const { t, to } = useLang()
  return (
    <section id="skills" aria-labelledby="skills-title" className="page py-20 sm:py-28">
      <Title id="skills-title" intro={t(ui.skillsIntro)}>{t(ui.skills)}</Title>
      <div className="grid gap-y-14">
        {skills.map((g) => (
          <div key={g.name.en} className="grid gap-x-12 gap-y-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <h3 className="text-2xl">{t(g.name)}</h3>
            <ul>
              {g.rows.map((row) => (
                <li key={row.skills.en} className="grid gap-x-8 border-t border-trait py-3 sm:grid-cols-2">
                  <p className="flex min-h-11 items-center font-semibold">{t(row.skills)}</p>
                  <p className="flex flex-wrap items-center gap-x-5">
                    {row.proofs.map((p) => p.slug
                      ? <Link key={p.slug} to={to(`/projects/${p.slug}`)} className="inline-flex min-h-11 items-center text-accent lien">{t(p.label)}</Link>
                      : <span key={p.label.en} className="inline-flex min-h-11 items-center text-discret">{t(p.label)}</span>)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="grid gap-x-12 gap-y-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <h3 className="text-2xl">{t(ui.alsoLearned)}</h3>
          <p className="max-w-[62ch] border-t border-trait pt-5">{t(alsoLearned)}</p>
        </div>
      </div>
    </section>
  )
}

function Path() {
  const { t } = useLang()
  return (
    <section id="path" aria-labelledby="path-title" className="border-t border-trait">
      <div className="page py-20 sm:py-28">
        <Title id="path-title">{t(ui.path)}</Title>
        <ol className="relative">
          <span aria-hidden="true" className="absolute top-3 bottom-8 left-[.6875rem] border-l-[3px] border-dashed border-or" />
          {steps.map((s) => (
            <li key={s.title.en} className="relative grid gap-x-12 gap-y-1 pb-12 pl-12 last:pb-0 lg:grid-cols-[13rem_minmax(0,1fr)]">
              <span aria-hidden="true" className={`absolute top-1 left-0 size-6 rounded-full border-[5px] border-or ${s.open ? 'bg-or' : 'bg-fond'}`} />
              <p className="text-discret">{t(s.dates)}</p>
              <div>
                <h3 className="text-2xl">{t(s.title)}</h3>
                <p className="mt-1.5">
                  {s.open ? <a href="#contact" className="inline-flex min-h-11 items-center font-semibold text-accent lien">{t(s.place)}</a> : t(s.place)}
                </p>
                {s.points && (
                  <ul className="mt-3 grid max-w-[66ch] list-disc gap-2 pl-5 marker:text-or">
                    {s.points.map((p) => <li key={p.en}>{t(p)}</li>)}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function About() {
  const { t } = useLang()
  return (
    <section id="about" aria-labelledby="about-title" className="bg-brume">
      <div className="page grid items-center gap-x-16 gap-y-10 py-20 sm:py-28 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <img src={abdy} width={460} height={460} alt={t({ en: 'Portrait of Abdy Mohameden in front of a screen of code.', fr: 'Portrait d’Abdy Mohameden devant un écran de code.' })} loading="lazy" decoding="async" className="h-auto w-full max-w-sm rounded-full" />
        <div>
          <h2 id="about-title" className="text-[clamp(2.25rem,5vw,3.75rem)]">{t(ui.about)}</h2>
          <div className="mt-6 grid max-w-[56ch] gap-4 text-lg">
            {profile.about.map((p) => <p key={p.en}>{t(p)}</p>)}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Home() {
  const { t } = useLang()
  usePageMeta(`${profile.name}, ${t(profile.role)}`, `${t(profile.intro)} ${t(profile.availability)}.`)
  return <><Hero /><Projects /><Awards /><Skills /><Path /><About /><Contact /></>
}
