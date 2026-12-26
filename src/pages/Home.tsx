import { useCallback, useRef } from 'react'
import { Link } from 'react-router'
import abdy from '../assets/people/abdy-mohameden.webp'
import ceremony from '../assets/people/ceremony.webp'
import guideFull from '../assets/design/charte-complete.webp'
import { ExternalLink } from '../components/ExternalLink'
import { Journey } from '../components/Journey'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectStage } from '../components/ProjectStage'
import { Ranking } from '../components/Ranking'
import { Mark } from '../components/Richat'
import { Contact } from '../components/Contact'
import { sheets, type Sheet } from '../data/design'
import { alsoLearned, awards, certificates, github, skills } from '../data/journey'
import { profile } from '../data/profile'
import { earlier, projects } from '../data/projects'
import { ui } from '../data/ui'
import { formatNumber, useLang } from '../i18n'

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
      {/* Sur téléphone : le nom, puis le plateau, puis les boutons et le texte. Au-delà, deux colonnes. */}
      <div className="page grid items-center gap-x-10 pt-6 pb-10 max-sm:flex max-sm:flex-col max-sm:items-stretch sm:gap-y-10 sm:pt-12 sm:pb-14 lg:grid-cols-[minmax(0,.94fr)_minmax(0,1.06fr)] lg:py-14">
        <div className="relative z-10 max-sm:contents">
          <div className="max-sm:relative max-sm:z-10">
            <h1 id="name" className="text-[10.6vw] leading-[.95] font-extrabold tracking-[-0.04em] whitespace-nowrap sm:text-[clamp(2.75rem,7.2vw,5.4rem)] sm:whitespace-normal">{profile.name}</h1>
            <p className="mt-2.5 text-[4.6vw] leading-tight font-semibold text-accent sm:mt-5 sm:text-[clamp(1.25rem,2.4vw,1.75rem)]">{t(profile.role)}</p>
          </div>
          <div className="max-sm:order-2 max-sm:flex max-sm:flex-col max-sm:gap-4">
            <p className="max-w-[46ch] max-sm:order-2 sm:mt-4 sm:text-lg">{t(profile.intro)}</p>
            <p className="flex max-w-[46ch] items-start gap-3 font-semibold max-sm:order-1 sm:mt-5">
              <Mark className="mt-1 size-5 shrink-0" color="var(--or)" />
              {t(profile.availability)}
            </p>
            <div className="mt-4 flex gap-3 sm:mt-8 sm:flex-wrap">
              <a href="#projects" className="bouton bouton-plein max-sm:flex-1 max-sm:px-1 max-sm:text-[min(1.0625rem,4.35vw)] max-sm:whitespace-nowrap">{t(ui.seeProjects)}</a>
              <ExternalLink href={profile.cv[lang]} className="bouton bouton-vide max-sm:flex-1 max-sm:px-1 max-sm:text-[min(1.0625rem,4.35vw)] max-sm:whitespace-nowrap"><span className="sm:hidden">{t(ui.myCv)}</span><span className="max-sm:hidden">{t(ui.openCv)}</span></ExternalLink>
            </div>
            <a href="#github" className="inline-flex min-h-11 items-center font-semibold text-accent max-sm:order-3 max-sm:text-balance sm:mt-4 lien">{t(ui.githubShort)}</a>
          </div>
        </div>
        <ProjectStage />
      </div>
    </section>
  )
}

function About() {
  const { t } = useLang()
  return (
    <section id="about" aria-labelledby="about-title" className="bg-brume">
      <div className="page grid items-center gap-x-16 gap-y-10 py-20 sm:py-28 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <img src={abdy} width={460} height={460} alt={t({ en: 'Portrait of Abdy Mohameden in front of a screen of code.', fr: 'Portrait d’Abdy Mohameden devant un écran de code.' })} loading="lazy" decoding="async" className="h-auto w-full max-w-48 rounded-full md:max-w-sm" />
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

function SheetImage({ sheet, className = '' }: { sheet: Sheet; className?: string }) {
  const { t } = useLang()
  const { big, phone } = sheet
  return (
    <picture className={phone ? className : `max-sm:hidden ${className}`}>
      {phone && <source media="(max-width: 639px)" srcSet={phone.src} width={phone.width} height={phone.height} />}
      <img src={big.src} width={big.width} height={big.height} alt={t(sheet.alt)} loading="lazy" decoding="async" className="h-auto w-full" />
    </picture>
  )
}

function Design() {
  const { t, to } = useLang()
  return (
    <section id="design" aria-labelledby="design-title" className="bg-brume">
      <div className="page py-20 sm:py-28">
        <Title id="design-title" intro={t(ui.designIntro)}>{t(ui.design)}</Title>
        <div lang="fr" className="overflow-hidden rounded-lg bg-[#f4f8f5] pb-4 shadow-[0_.6rem_1.6rem_rgb(10_27_56/.14)] sm:pb-6">
          <SheetImage sheet={sheets.title} />
          <div className="grid items-start gap-y-5 pt-5 sm:gap-y-2 md:grid-cols-2">
            <div className="grid gap-y-5 sm:gap-y-2"><SheetImage sheet={sheets.colours} /><SheetImage sheet={sheets.icons} /></div>
            <div className="grid gap-y-5 sm:gap-y-2"><SheetImage sheet={sheets.parts} /><SheetImage sheet={sheets.type} /></div>
          </div>
        </div>
        <p className="mt-6 flex flex-wrap gap-x-8">
          <ExternalLink href={guideFull} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent lien">{t(ui.fullGuide)}</ExternalLink>
          <Link to={to('/projects/mauritanie-explorer')} className="inline-flex min-h-11 items-center font-semibold text-accent lien">{t(ui.readCase)}</Link>
        </p>
      </div>
    </section>
  )
}

function Github() {
  const { t, lang } = useLang()
  const count = useRef<HTMLSpanElement>(null)
  const [mine, second] = github.ranking
  const total = formatNumber(mine, lang)
  // Le nombre monte avec la première colonne ; les lecteurs d'écran lisent toujours la valeur finale.
  const onCount = useCallback((n: number) => { if (count.current) count.current.textContent = formatNumber(n, lang) }, [lang])
  return (
    <section id="github" aria-labelledby="github-title" className="overflow-clip">
      <div className="page grid items-center gap-x-14 gap-y-12 py-20 sm:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <div>
          <h2 id="github-title" className="max-w-[12ch] text-[clamp(2.25rem,5vw,3.75rem)]">{t(ui.githubTitle)}</h2>
          <p className="mt-8">
            <span className="sr-only">{total} </span>
            <span ref={count} aria-hidden="true" className="block text-[clamp(4.75rem,11.5vw,9rem)] leading-[.9] font-extrabold tracking-[-0.05em] text-accent">{total}</span>
            <span className="mt-3 block text-xl font-semibold">{t(ui.githubCount)}</span>
          </p>
          <p className="mt-6 max-w-[42ch] text-lg"><strong className="font-extrabold">{formatNumber(mine / second, lang)}</strong> {t(ui.githubRead)}</p>
          <p className="mt-4 max-w-[46ch] text-discret">
            {lang === 'fr'
              ? `Classement committers.top du ${t(github.date)} : ${github.accounts} comptes en Mauritanie, contributions publiques sur un an.`
              : `Ranking by committers.top, ${t(github.date)}: ${github.accounts} accounts in Mauritania, public contributions over one year.`}
          </p>
          <p className="mt-3 flex flex-wrap gap-x-8">
            <ExternalLink href={github.source} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent lien">{t(ui.ranking)}</ExternalLink>
            <ExternalLink href={profile.github} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent lien">{t(ui.githubProfile)}</ExternalLink>
          </p>
        </div>
        <Ranking onCount={onCount} />
      </div>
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
        {([[ui.alsoLearned, alsoLearned], [ui.certificates, certificates]] as const).map(([title, text]) => (
          <div key={title.en} className="grid gap-x-12 gap-y-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <h3 className="text-2xl">{t(title)}</h3>
            <p className="border-t border-trait pt-4"><span className="block max-w-[62ch]">{t(text)}</span></p>
          </div>
        ))}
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
        <Journey />
      </div>
    </section>
  )
}

export function Home() {
  return <><Hero /><About /><Projects /><Design /><Github /><Awards /><Skills /><Path /><Contact /></>
}
