import { useEffect, useRef } from 'react'
import body1600 from '../assets/people/regard-1-1600.webp'
import body2560 from '../assets/people/regard-1-2560.webp'
import eyes1600 from '../assets/people/regard-2-1600.webp'
import eyes2560 from '../assets/people/regard-2-2560.webp'
import turnA1600 from '../assets/people/regard-3-1600.webp'
import turnA2560 from '../assets/people/regard-3-2560.webp'
import turnB1600 from '../assets/people/regard-4-1600.webp'
import turnB2560 from '../assets/people/regard-4-2560.webp'
import turnC1600 from '../assets/people/regard-5-1600.webp'
import turnC2560 from '../assets/people/regard-5-2560.webp'
import turnD1600 from '../assets/people/regard-6-1600.webp'
import turnD2560 from '../assets/people/regard-6-2560.webp'
import turnE1600 from '../assets/people/regard-7-1600.webp'
import turnE2560 from '../assets/people/regard-7-2560.webp'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

/** Même condition que dans index.css : assez large pour écrire à côté du visage. */
const WIDE = '(min-width: 40rem) and (min-aspect-ratio: 5/4)'
/** Après la photo entière : les yeux partent, puis la tête tourne. Ces images ne contiennent que la tête, le corps ne bouge donc jamais. */
const HEADS = [
  [eyes1600, eyes2560], [turnA1600, turnA2560], [turnB1600, turnB2560],
  [turnC1600, turnC2560], [turnD1600, turnD2560], [turnE1600, turnE2560],
]
/** Temps minimum entre deux images, plus long que le fondu d'index.css, pour qu'un défilement rapide montre quand même le mouvement. */
const PACE = 90
/** Sans défilement pendant ce temps, la tête finit de tourner seule. */
const IDLE = 1200

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/**
 * La photo est le fond de la section, et le défilement la fait avancer comme un film : Abdy regarde
 * le visiteur, puis tourne la tête vers son texte. En remontant, il revient vers le visiteur.
 * Sur téléphone, le portrait est centré, puis glisse à gauche pendant que le titre arrive devant ses yeux.
 * Sans script ou en mouvement réduit, seule la première image est affichée.
 */
export function About() {
  const { t } = useLang()
  const section = useRef<HTMLElement>(null)
  const plan = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const [box, pinned] = [section.current, plan.current]
    if (!box || !pinned) return
    const heads = [...pinned.querySelectorAll<HTMLImageElement>('.apropos-tete')]
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let idle = 0
    let next = 0
    let done = false
    let goal = 0
    let shown = 0

    const step = () => {
      next = 0
      const to = shown + Math.sign(goal - shown)
      // Une image pas encore chargée arrête le film ici : on ne montre jamais un trou.
      const still = to === shown || (to > shown && !heads[to - 1].naturalWidth)
      // Pendant le passage, l'ancienne image reste sous la nouvelle ; ensuite, une seule est affichée.
      const before = shown
      if (!still) shown = to
      heads.forEach((head, i) => head.toggleAttribute('data-visible', i === shown - 1 || i === before - 1))
      pinned.style.setProperty('--tour', String(shown / heads.length))
      if (!still) next = window.setTimeout(step, PACE)
    }
    const follow = () => {
      clearTimeout(idle)
      const { top, bottom, height } = box.getBoundingClientRect()
      if (calm.matches || top > innerHeight * 0.65 || bottom < 0) done = false
      const start = parseFloat(getComputedStyle(pinned).top) || 0
      const run = height - pinned.offsetHeight
      // Section fixée : la tête suit la course. Sinon : elle tourne pendant que la photo monte, et finit quand elle touche le menu.
      const progress = run > 1 ? clamp(((start - top) / run - 0.1) / 0.7) : clamp((innerHeight * 0.5 - top) / (innerHeight * 0.5 - 90))
      goal = calm.matches ? 0 : done ? heads.length : Math.round(progress * heads.length)
      if (!calm.matches && goal < heads.length && top < innerHeight * 0.56) {
        idle = window.setTimeout(() => { done = true; follow() }, IDLE)
      }
      pinned.toggleAttribute('data-film', !calm.matches)
      if (!next) step()
    }

    follow()
    addEventListener('scroll', follow, { passive: true })
    addEventListener('resize', follow)
    calm.addEventListener('change', follow)
    heads.forEach((head) => head.addEventListener('load', follow))
    return () => {
      clearTimeout(idle)
      clearTimeout(next)
      removeEventListener('scroll', follow)
      removeEventListener('resize', follow)
      calm.removeEventListener('change', follow)
      pinned.removeAttribute('data-film')
      heads.forEach((head) => { head.removeEventListener('load', follow); head.removeAttribute('data-visible') })
    }
  }, [])

  return (
    <section ref={section} id="about" aria-labelledby="about-title" className="apropos bg-brume">
      <div ref={plan} className="apropos-plan">
        <div className="apropos-film">
          <div className="apropos-cadre">
            <img
              src={body1600} srcSet={`${body1600} 1600w, ${body2560} 2560w`} sizes={`${WIDE} max(100vw, 180vh), min(258vw, 145vh)`}
              width={2560} height={1429} loading="lazy" decoding="async"
              alt={t({ en: 'Portrait of Abdy Mohameden in a blue hooded sweatshirt.', fr: 'Portrait d’Abdy Mohameden en sweat à capuche bleu.' })}
            />
            {HEADS.map(([small, large]) => (
              <img
                key={small} className="apropos-tete" src={small} srcSet={`${small} 550w, ${large} 880w`} sizes={`${WIDE} max(35vw, 62vh), min(89vw, 50vh)`}
                width={880} height={1216} loading="lazy" decoding="async" alt=""
              />
            ))}
          </div>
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
