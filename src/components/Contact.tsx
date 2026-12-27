import { useState, useSyncExternalStore } from 'react'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { ExternalLink } from './ExternalLink'
import { Richat } from './Richat'

const LOGOS = {
  LinkedIn: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  GitHub: 'M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z',
}

/** Sur téléphone, le logo remplace le nom et la flèche, pour tenir sur la ligne du CV ; le nom reste lu par les lecteurs d'écran. */
function Profile({ name, href }: { name: keyof typeof LOGOS; href: string }) {
  return (
    <ExternalLink href={href} className="inline-flex min-h-12 items-center font-semibold lien max-sm:min-w-12 max-sm:justify-center max-sm:[&>span[aria-hidden]]:hidden">
      <svg viewBox="0 0 24 24" className="size-7 sm:hidden" aria-hidden="true" fill="currentColor"><path d={LOGOS[name]} /></svg>
      <span className="max-sm:sr-only">{name}</span>
    </ExternalLink>
  )
}

export function Contact() {
  const { t, lang } = useLang()
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setState('copied')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 4000)
  }
  const link = 'inline-flex min-h-12 items-center font-semibold lien'

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-clip bg-[#0b54e8] text-white [--accent:#fff] lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:items-center">
      <Richat className="absolute -right-[18rem] -bottom-[22rem] w-[52rem] opacity-20 mix-blend-soft-light" />
      <div className="page relative py-20 sm:py-28">
        <h2 id="contact-title" className="max-w-[18ch] text-[clamp(2.25rem,5.5vw,4.25rem)]">{t(ui.contactTitle)}</h2>
        <p className="mt-6 max-w-[52ch] text-lg">{t(ui.contactText)}</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={`mailto:${profile.email}?subject=${encodeURIComponent(ui.mailSubject[lang])}`} className="inline-flex min-h-12 items-center text-[clamp(1.05rem,4.6vw,2rem)] leading-tight font-bold break-all lien">{profile.email}</a>
          <button type="button" onClick={copy} className="inline-flex min-h-12 items-center rounded-full bg-white px-5 font-semibold text-[#0a3fae] hover:bg-[#0a1b38] hover:text-white">
            {t(state === 'copied' ? ui.copied : state === 'failed' ? ui.copyFailed : ui.copy)}
          </button>
          <span role="status" className="sr-only">{state === 'copied' ? t(ui.copied) : state === 'failed' ? t(ui.copyFailed) : ''}</span>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-1 max-sm:gap-x-3">
          <ExternalLink href={profile.cv[lang]} className={link}>{t(ui.openCv)}</ExternalLink>
          <Profile name="LinkedIn" href={profile.linkedin} />
          <Profile name="GitHub" href={profile.github} />
        </div>
      </div>
    </section>
  )
}

/** L'année en cours chez le visiteur. La page écrite d'avance porte celle de la construction : elle se corrige seule en janvier. */
const thisYear = () => new Date().getFullYear()

export function Footer() {
  const { t } = useLang()
  const year = useSyncExternalStore(() => () => {}, thisYear, () => __BUILD_YEAR__)
  return (
    <footer className="bg-[#0a1b38] text-white [--accent:#fff]">
      <div className="page flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-6 text-base">
        <p className="text-balance">{profile.name}, {t(profile.signature)}</p>
        <p>{`© ${year}. ${t(ui.rights)}`}</p>
      </div>
    </footer>
  )
}
