import { useEffect, useRef, useState } from 'react'
import body from '../assets/linux/corps.webp'
import arm from '../assets/linux/bras.webp'
import head from '../assets/linux/tete.webp'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

/**
 * Linux est aussi une compétence : son pingouin se tient debout sur la première ligne et montre les autres avec son bâton.
 * Il bouge moins de cinq secondes quand il arrive à l'écran, puis seulement si on le survole.
 */
export function Tux({ id }: { id: string }) {
  const { t } = useLang()
  const root = useRef<HTMLDivElement>(null)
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

  return (
    <div ref={root} id={id} data-seen={seen || undefined} className="tux">
      <div className="tux-scene">
        <img src={body} alt={t(ui.linux)} width="768" height="497" loading="lazy" />
        <img src={head} alt="" width="768" height="497" loading="lazy" className="tux-tete" />
        <img src={arm} alt="" width="768" height="497" loading="lazy" className="tux-bras" />
      </div>
      <p className="tux-nom">Linux</p>
    </div>
  )
}
