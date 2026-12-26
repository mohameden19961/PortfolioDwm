import { useEffect, useRef } from 'react'
import abdy from '../assets/people/abdy-mohameden.webp'
import { profile } from '../data/profile'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

/** Couleurs des anneaux, lues dans le thème en cours. */
const RINGS = ['--r5', '--or', '--accent'] as const
const RING_COUNT = 11
/** Sans défilement pendant ce temps, le portrait finit de se former seul : personne ne reste devant une section sans photo. */
const IDLE = 900

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)

type Dot = {
  /** Place dans le portrait, de -1 à 1. */
  u: number; v: number
  /** Place sur les anneaux : numéro, angle et rayon. */
  ring: number; angle: number; radius: number
  /** Retard au départ, plus grand vers le bord du portrait. */
  delay: number
  color: string
  /** Ce point reste sur son anneau. */
  still?: boolean
}

/** Un point par case de la photo. Le hasard est fixe : le dessin est le même à chaque visite. */
function readDots(img: HTMLImageElement, size: number): Dot[] {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return []
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, size, size)
  const { data } = ctx.getImageData(0, 0, size, size)
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const dots: Dot[] = []
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = ((x + 0.5) / size) * 2 - 1
      const v = ((y + 0.5) / size) * 2 - 1
      const fromCentre = Math.hypot(u, v)
      if (fromCentre > 0.99) continue
      const i = (y * size + x) * 4
      const ring = Math.floor(random() ** 0.8 * RING_COUNT)
      const angle = random() * Math.PI * 2
      const wave = 1 + 0.05 * Math.sin(2 * angle + 0.6 + ring * 0.12) + 0.03 * Math.sin(3 * angle + 2.1) + 0.012 * Math.sin(7 * angle)
      dots.push({
        u, v, ring, angle,
        radius: (1.12 + ring * 0.235 + (random() - 0.5) * 0.05) * wave,
        delay: fromCentre * 0.22 + random() * 0.16,
        color: `rgb(${data[i]} ${data[i + 1]} ${data[i + 2]})`,
      })
    }
  }
  const still = dots.filter((_, i) => i % 4 === 0).map((d) => ({ ...d, angle: d.angle + 2.4, still: true }))
  // Rangés par couleur d'anneau : le dessin change moins souvent de couleur.
  return [...dots, ...still].sort((a, b) => (a.ring % 3) - (b.ring % 3))
}

/**
 * Le fond de la section avance avec le défilement : les points de l'Œil du Sahara quittent
 * leurs anneaux et forment le portrait. Sans script ou en mouvement réduit, la photo est simplement là.
 */
export function About() {
  const { t } = useLang()
  const section = useRef<HTMLElement>(null)
  const plan = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const text = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const [box, pinned, paper, img, words] = [section.current, plan.current, canvas.current, photo.current, text.current]
    const ctx = paper?.getContext('2d')
    if (!box || !pinned || !paper || !img || !words || !ctx) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let dots: Dot[] = []
    let colors: string[] = []
    let frame = 0
    let idle = 0
    let last = 0
    let shown = -1
    let target = 0
    let now = 0
    let done = false
    let narrow = false
    let size = 0
    const place = { width: 0, height: 0, x: 0, y: 0, half: 0, textLeft: 0 }

    const draw = (p: number) => {
      const { width, height, x: cx, y: cy, half, textLeft } = place
      const sharp = smooth(clamp((p - 0.74) / 0.14))
      if (sharp !== shown) img.style.setProperty('--photo', String((shown = sharp)))
      ctx.clearRect(0, 0, width, height)
      const cell = (half * 2) / size
      let ink = ''
      for (const d of dots) {
        if (sharp === 1 && !d.still) continue
        const near = d.still ? 0 : smooth(clamp((p * 1.42 - d.delay) / 0.62))
        const angle = d.angle + p * (0.5 + d.ring * 0.05) * (d.ring % 2 ? 1 : -1)
        const x = cx + half * (d.u * near + Math.cos(angle) * d.radius * (1 - near))
        const y = cy + half * (d.v * near + Math.sin(angle) * d.radius * (1 - near))
        if (x < -9 || y < -9 || x > width + 9 || y > height + 9) continue
        // Derrière le texte, les points s'effacent presque : la lecture passe d'abord.
        const beside = narrow ? clamp((height - y) / 50) : 0.1 + 0.9 * clamp((textLeft - x) / 150)
        ctx.globalAlpha = beside * (d.still ? 0.7 : (1 - sharp) * (0.8 + 0.2 * near))
        const color = near > 0.45 ? d.color : colors[d.ring % 3]
        if (color !== ink) ctx.fillStyle = ink = color
        ctx.beginPath()
        ctx.arc(x, y, cell * (0.35 + 0.19 * near), 0, 7)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    // Le rattrapage suit le temps écoulé, pas le nombre d'images : même vitesse sur un téléphone lent.
    const step = (time: number) => {
      frame = 0
      now += (target - now) * (1 - Math.exp(-Math.min(time - (last || time - 16), 100) / 85))
      last = time
      if (Math.abs(target - now) < 0.0008) now = target
      draw(now)
      if (now === target) last = 0
      else frame = requestAnimationFrame(step)
    }
    const follow = () => {
      const { top, bottom, height } = box.getBoundingClientRect()
      clearTimeout(idle)
      if (top > innerHeight || bottom < 0) {
        // Hors de l'écran : tout est remis en place d'un coup, sans dessiner chaque image.
        done = false
        target = top > 0 ? 0 : 1
        if (now !== target) draw((now = target))
        return
      }
      if (top > innerHeight * 0.6) done = false
      const start = parseFloat(getComputedStyle(pinned).top) || 0
      const run = height - pinned.offsetHeight
      if (run > 1) {
        target = done ? 1 : clamp((start - top) / run)
      } else {
        // Écran trop petit pour fixer la section : la photo se forme pendant qu'elle monte.
        const r = img.getBoundingClientRect()
        target = done ? 1 : clamp((innerHeight * 0.9 - r.top) / (innerHeight * 0.4 + r.height / 2))
      }
      if (target < 1 && top < innerHeight * 0.4) {
        idle = window.setTimeout(() => { done = true; target = 1; frame ||= requestAnimationFrame(step) }, IDLE)
      }
      frame ||= requestAnimationFrame(step)
    }
    const paint = () => {
      const style = getComputedStyle(box)
      colors = RINGS.map((name) => style.getPropertyValue(name).trim())
      draw(now)
    }
    const measure = () => {
      const wanted = innerWidth < 768 ? 40 : 68
      if (wanted !== size) dots = readDots(img, (size = wanted))
      const zone = pinned.getBoundingClientRect()
      const face = img.getBoundingClientRect()
      const copy = words.getBoundingClientRect()
      narrow = innerWidth < 768
      const ratio = Math.min(devicePixelRatio || 1, narrow ? 1.5 : 2)
      Object.assign(place, {
        // Sur téléphone, le dessin s'arrête au-dessus du texte : trois fois moins de surface à redessiner.
        width: zone.width, height: narrow ? copy.top - zone.top - 8 : zone.height,
        x: face.left - zone.left + face.width / 2, y: face.top - zone.top + face.height / 2, half: face.width / 2,
        textLeft: copy.left - zone.left - 8,
      })
      paper.style.height = `${place.height}px`
      paper.width = Math.round(place.width * ratio)
      paper.height = Math.round(place.height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      paint()
      follow()
    }

    const sizes = new ResizeObserver(measure)
    const theme = new MutationObserver(paint)
    const stop = () => {
      cancelAnimationFrame(frame)
      clearTimeout(idle)
      frame = 0
      sizes.disconnect()
      theme.disconnect()
      removeEventListener('scroll', follow)
      img.style.removeProperty('--photo')
      shown = -1
    }
    const begin = () => {
      stop()
      if (calm.matches || !img.naturalWidth) return
      sizes.observe(pinned)
      sizes.observe(words)
      theme.observe(document.documentElement, { attributeFilter: ['data-theme'] })
      addEventListener('scroll', follow, { passive: true })
    }
    if (img.complete) begin()
    img.addEventListener('load', begin)
    calm.addEventListener('change', begin)
    return () => {
      stop()
      img.removeEventListener('load', begin)
      calm.removeEventListener('change', begin)
    }
  }, [])

  return (
    <section ref={section} id="about" aria-labelledby="about-title" className="bg-brume">
      <div ref={plan} className="apropos-plan">
        <canvas ref={canvas} aria-hidden="true" className="apropos-points" />
        <div className="page relative grid w-full items-center gap-x-16 gap-y-10 py-20 sm:py-28 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <img ref={photo} src={abdy} width={460} height={460} alt={t({ en: 'Portrait of Abdy Mohameden in front of a screen of code.', fr: 'Portrait d’Abdy Mohameden devant un écran de code.' })} loading="lazy" decoding="async" className="apropos-photo h-auto w-full max-w-48 rounded-full md:max-w-sm" />
          <div ref={text}>
            <h2 id="about-title" className="text-[clamp(2.25rem,5vw,3.75rem)]">{t(ui.about)}</h2>
            <div className="mt-6 grid max-w-[56ch] gap-4 text-lg">
              {profile.about.map((p) => <p key={p.en}>{t(p)}</p>)}
            </div>
          </div>
        </div>
      </div>
      <div className="apropos-course" />
    </section>
  )
}
