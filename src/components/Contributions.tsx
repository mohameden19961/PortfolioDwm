import { useEffect, useId, useRef } from 'react'
import { github } from '../data/journey'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { point, ring } from '../shape'

const { contributions, second } = github
const RINGS = 37
const STEP = 490 / RINGS
/** Nombre d'anneaux du deuxième : la surface est proportionnelle au nombre de contributions. */
const INNER = Math.round(RINGS * Math.sqrt(second / contributions))
const GOLD = INNER * STEP

/** Répartit exactement `count` points sur les anneaux `from` à `to` : un point par contribution. */
function dots(count: number, from: number, to: number) {
  const before = (k: number) => Math.round((count * (k * k - from * from)) / (to * to - from * from))
  let d = ''
  for (let k = from; k < to; k++) {
    const n = before(k + 1) - before(k)
    for (let i = 0; i < n; i++) d += `M${point((k + 0.5) * STEP, ((i + (k % 2) / 2) / n) * Math.PI * 2)}h.01`
  }
  return d
}

const inner = dots(second, 0, INNER)
const outer = dots(contributions - second, INNER, RINGS)
const goldLine = ring(GOLD)

/** Les contributions GitHub, un point chacune, posées en anneaux comme la structure de Richat. */
export function Contributions({ onCount }: { onCount: (n: number) => void }) {
  const { t, lang } = useLang()
  const clip = useId()
  const root = useRef<HTMLDivElement>(null)
  const circle = useRef<SVGCircleElement>(null)
  const label = `${contributions.toLocaleString(lang)} ${t(ui.githubCount)}. ${t(ui.secondPlace)} ${second.toLocaleString(lang)}.`

  useEffect(() => {
    const el = root.current
    const mask = circle.current
    // Déjà visible ou mouvement réduit : tout est affiché sans animation.
    if (!el || !mask || matchMedia('(prefers-reduced-motion: reduce)').matches || el.getBoundingClientRect().top < innerHeight) return
    let frame = 0
    const show = (p: number) => {
      mask.setAttribute('r', String(p * 520))
      el.toggleAttribute('data-gold', p * RINGS >= INNER)
      onCount(Math.round(contributions * p * p))
    }
    show(0)
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const x = Math.min(1, (now - start) / 2400)
        show(1 - (1 - x) ** 2)
        if (x < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }, { threshold: 0.35 })
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      show(1)
    }
  }, [onCount])

  return (
    <div ref={root} data-gold="" className="group relative mx-auto w-full max-w-[38rem]">
      <svg viewBox="0 20 1000 960" role="img" aria-label={label} className="block w-full">
        <clipPath id={clip}><circle ref={circle} cx="500" cy="500" r="520" /></clipPath>
        <g clipPath={`url(#${clip})`} fill="none" strokeLinecap="round" strokeWidth="8.6">
          <path d={inner} stroke="var(--point-doux)" />
          <path d={outer} stroke="var(--point)" />
        </g>
        <path d={goldLine} fill="none" stroke="var(--fond)" strokeWidth="13" className="opacity-0 transition-opacity duration-500 group-data-gold:opacity-100" />
        <path d={goldLine} fill="none" stroke="var(--or)" strokeWidth="5" className="opacity-0 transition-opacity duration-500 group-data-gold:opacity-100" />
      </svg>
      <p aria-hidden="true" className="absolute top-[19.5%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-or bg-fond px-3 py-1 text-sm leading-tight font-semibold whitespace-nowrap opacity-0 transition-opacity duration-500 group-data-gold:opacity-100 sm:text-base">
        {t(ui.secondPlace)} {second.toLocaleString(lang)}
      </p>
    </div>
  )
}
