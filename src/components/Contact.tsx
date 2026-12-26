import { useState } from 'react'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { ExternalLink } from './ExternalLink'
import { Richat } from './Richat'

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
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-clip bg-[#0b54e8] text-white [--accent:#fff]">
      <Richat className="absolute -right-[18rem] -bottom-[22rem] w-[52rem] opacity-20 mix-blend-soft-light" />
      <div className="page relative py-20 sm:py-28">
        <h2 id="contact-title" className="max-w-[18ch] text-[clamp(2.25rem,5.5vw,4.25rem)]">{t(ui.contactTitle)}</h2>
        <p className="mt-6 max-w-[52ch] text-lg">{t(ui.contactText)}</p>
        <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={`mailto:${profile.email}`} className="inline-flex min-h-12 items-center text-[clamp(1.05rem,4.6vw,2rem)] leading-tight font-bold break-all lien">{profile.email}</a>
          <button type="button" onClick={copy} className="inline-flex min-h-12 items-center rounded-full bg-white px-5 font-semibold text-[#0a3fae] hover:bg-[#0a1b38] hover:text-white">
            {t(state === 'copied' ? ui.copied : state === 'failed' ? ui.copyFailed : ui.copy)}
          </button>
          <span role="status" className="sr-only">{state === 'copied' ? t(ui.copied) : state === 'failed' ? t(ui.copyFailed) : ''}</span>
        </div>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-1">
          <ExternalLink href={profile.cv[lang]} className={link}>{t(ui.openCv)}</ExternalLink>
          <ExternalLink href={profile.linkedin} className={link}>LinkedIn</ExternalLink>
          <ExternalLink href={profile.github} className={link}>GitHub</ExternalLink>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="bg-[#0a1b38] text-white [--accent:#fff]">
      <div className="page flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-6 text-base">
        <p>{profile.name}. {t(ui.builtWith)}</p>
        <ExternalLink href={profile.siteCode} className="inline-flex min-h-11 items-center lien">{t(ui.seeCode)}</ExternalLink>
      </div>
    </footer>
  )
}
