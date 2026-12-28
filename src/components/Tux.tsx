import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import body from '../assets/linux/corps.webp'
import arm from '../assets/linux/bras.webp'
import head from '../assets/linux/tete.webp'
import { linux } from '../data/journey'
import { anchor } from '../data/search'
import { useLang } from '../i18n'
import { SkillIcon } from './SkillList'

/**
 * Le pingouin de Linux, debout sur la première ligne des compétences. Son bâton montre les autres compétences ;
 * un appui ouvre ce qui est utilisé sous Linux et le projet qui le montre.
 * Il bouge moins de cinq secondes quand il arrive à l'écran, puis seulement si on le survole.
 */
export function Tux({ id }: { id: string }) {
  const { t, to } = useLang()
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      setSeen(true)
      observer.disconnect()
    }, { threshold: 0.8 })
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={root} id={id} data-seen={seen || undefined} className="tux">
      <button type="button" aria-expanded={open} aria-controls="linux-info" onClick={() => setOpen(!open)}>
        <span className="tux-scene">
          <img src={body} alt="" width="768" height="497" loading="lazy" />
          <img src={head} alt="" width="768" height="497" loading="lazy" className="tux-tete" />
          <img src={arm} alt="" width="768" height="497" loading="lazy" className="tux-bras" />
        </span>
        <span className="tux-nom">
          Linux<span className="sr-only">{t({ en: ', what I use', fr: ', ce que j’utilise' })}</span>
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v9M1.5 6h9" /></svg>
        </span>
      </button>
      <div id="linux-info" className="tux-info" hidden={!open}>
        <p className="font-bold">{t(linux.title)}</p>
        <ul>
          {linux.items.map((i) => <li key={i.name}><SkillIcon icon={i.icon} /><p><b>{i.name}</b> {t(i.text)}</p></li>)}
        </ul>
        <p className="text-discret">{t(linux.proof.text)} <Link to={to(`/#${anchor('early', linux.proof.name)}`)} state={{ found: true }} onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center text-accent lien">{linux.proof.name}</Link></p>
      </div>
    </div>
  )
}
