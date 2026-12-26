import { useEffect, useRef } from 'react'
import visitor800 from '../assets/people/regard-visiteur-etroit-800.webp'
import visitor1400 from '../assets/people/regard-visiteur-etroit-1400.webp'
import visitor1600 from '../assets/people/regard-visiteur-large-1600.webp'
import visitor2560 from '../assets/people/regard-visiteur-large-2560.webp'
import text800 from '../assets/people/regard-texte-etroit-800.webp'
import text1400 from '../assets/people/regard-texte-etroit-1400.webp'
import text1600 from '../assets/people/regard-texte-large-1600.webp'
import text2560 from '../assets/people/regard-texte-large-2560.webp'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

/** Même condition que dans index.css : assez large pour écrire à côté du visage. */
const WIDE = '(min-width: 64rem) and (min-aspect-ratio: 5/4)'
/** Sans défilement pendant ce temps, le regard va seul vers le texte. */
const IDLE = 1200

const LOOKS = [
  { narrow: `${visitor800} 800w, ${visitor1400} 1400w`, wide: `${visitor1600} 1600w, ${visitor2560} 2560w`, src: visitor1600 },
  { narrow: `${text800} 800w, ${text1400} 1400w`, wide: `${text1600} 1600w, ${text2560} 2560w`, src: text1600 },
]

/**
 * La photo est le fond de la section. Abdy regarde d'abord le visiteur, puis, avec le défilement,
 * son texte. En remontant, il regarde de nouveau le visiteur.
 * Sans script ou en mouvement réduit, seule la première image est affichée.
 */
export function About() {
  const { t } = useLang()
  const section = useRef<HTMLElement>(null)
  const plan = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const [box, pinned] = [section.current, plan.current]
    if (!box || !pinned) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let idle = 0
    let done = false

    const follow = () => {
      clearTimeout(idle)
      const { top, bottom, height } = box.getBoundingClientRect()
      if (calm.matches || top > innerHeight * 0.6 || bottom < 0) done = false
      const start = parseFloat(getComputedStyle(pinned).top) || 0
      const run = height - pinned.offsetHeight
      // Section fixée : au tiers de sa course. Sinon : quand le visage arrive en haut de l'écran.
      const passed = run > 1 ? (start - top) / run > 0.35 : top < innerHeight * 0.28
      const onText = !calm.matches && (done || passed)
      pinned.toggleAttribute('data-regard-texte', onText)
      if (!calm.matches && !onText && top < innerHeight * 0.45) {
        idle = window.setTimeout(() => { done = true; follow() }, IDLE)
      }
    }

    follow()
    addEventListener('scroll', follow, { passive: true })
    addEventListener('resize', follow)
    calm.addEventListener('change', follow)
    return () => {
      clearTimeout(idle)
      removeEventListener('scroll', follow)
      removeEventListener('resize', follow)
      calm.removeEventListener('change', follow)
    }
  }, [])

  return (
    <section ref={section} id="about" aria-labelledby="about-title" className="apropos bg-brume">
      <div ref={plan} className="apropos-plan">
        <div className="apropos-film">
          {LOOKS.map((look, i) => (
            <picture key={look.src}>
              <source media={WIDE} srcSet={look.wide} sizes="max(100vw, 180vh)" width={2560} height={1429} />
              <img
                src={look.src} srcSet={look.narrow} sizes="100vw" width={1400} height={984} loading="lazy" decoding="async"
                alt={i ? '' : t({ en: 'Portrait of Abdy Mohameden in a blue hooded sweatshirt.', fr: 'Portrait d’Abdy Mohameden en sweat à capuche bleu.' })}
              />
            </picture>
          ))}
        </div>
        <div className="page apropos-page">
          <div className="apropos-texte">
            <h2 id="about-title">{t(ui.about)}</h2>
            <div className="grid max-w-[56ch] gap-4 text-lg">
              {profile.about.map((p) => <p key={p.en}>{t(p)}</p>)}
            </div>
            <p className="apropos-mention">{t(ui.aiPictures)}</p>
          </div>
        </div>
      </div>
      <div className="apropos-course" />
    </section>
  )
}
