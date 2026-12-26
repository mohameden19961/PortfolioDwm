import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Richat } from './Richat'

const STEP = 360 / projects.length
const rad = (deg: number) => (deg * Math.PI) / 180
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Un plateau tournant : les écrans des projets sont posés sur l'Œil du Sahara.
 * Choisir un nom, toucher un écran ou faire glisser le plateau amène un projet devant.
 */
export function ProjectStage() {
  const { t, to } = useLang()
  const navigate = useNavigate()
  const [active, setActive] = useState(0)
  const ground = useRef<HTMLDivElement>(null)
  const panes = useRef<(HTMLDivElement | null)[]>([])
  const angle = useRef(0)
  const frame = useRef(0)
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)

  /** Place chaque écran sur l'ellipse, selon l'angle du plateau. */
  const draw = useCallback(() => {
    panes.current.forEach((pane, i) => {
      if (!pane) return
      const a = rad(i * STEP + angle.current)
      const near = (Math.cos(a) + 1) / 2 // 1 devant, 0 au fond
      const scale = 0.46 + 0.54 * near ** 1.2
      pane.style.transform = `translate(-50%, 0) translate(${(Math.sin(a) * 60).toFixed(2)}%, ${(-(1 - near) * 94).toFixed(2)}%) scale(${scale.toFixed(3)}) rotateY(${(Math.sin(a) * -26).toFixed(1)}deg)`
      pane.style.zIndex = String(Math.round(near * 100))
      pane.style.setProperty('--loin', ((1 - near) * 0.62).toFixed(2))
    })
    if (ground.current) ground.current.style.transform = `rotate(${(-angle.current).toFixed(2)}deg)`
  }, [])

  const turnTo = useCallback((target: number, duration = 750) => {
    cancelAnimationFrame(frame.current)
    const from = angle.current
    if (calm()) {
      angle.current = target
      draw()
      return
    }
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      angle.current = from + (target - from) * (1 - (1 - p) ** 4)
      draw()
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [draw])

  /** Amène le projet devant par le chemin le plus court. */
  const show = useCallback((index: number) => {
    setActive(index)
    const target = -index * STEP
    turnTo(target + Math.round((angle.current - target) / 360) * 360)
  }, [turnTo])

  useEffect(() => {
    // Un seul tour d'entrée, puis plus rien ne bouge sans la personne.
    if (calm()) draw()
    else {
      angle.current = -STEP * 1.5
      draw()
      turnTo(0, 1300)
    }
    return () => cancelAnimationFrame(frame.current)
  }, [draw, turnTo])

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    cancelAnimationFrame(frame.current)
    drag.current = { x: e.clientX, from: angle.current, moved: false }
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 6) return
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId)
    d.moved = true
    angle.current = d.from + (dx / e.currentTarget.clientWidth) * 150
    draw()
  }
  const up = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.moved) {
      const nearest = Math.round(-angle.current / STEP)
      show(((nearest % projects.length) + projects.length) % projects.length)
      return
    }
    const pane = (e.target as HTMLElement).closest<HTMLElement>('[data-pane]')
    if (!pane) return show(active)
    const index = Number(pane.dataset.pane)
    if (index === active) navigate(to(`/projects/${projects[index].slug}`))
    else show(index)
  }
  const cancel = () => {
    if (drag.current) show(active)
    drag.current = null
  }

  const project = projects[active]
  return (
    <section aria-label={t(ui.preview)}>
      <div
        aria-hidden="true"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        className="relative mx-auto aspect-[100/68] cursor-grab max-lg:max-w-[36rem] touch-pan-y select-none active:cursor-grabbing"
      >
        <div className="absolute top-[55%] left-1/2 aspect-square w-[116%] -translate-x-1/2 -translate-y-1/2 scale-y-[.48]">
          <div ref={ground} className="size-full"><Richat className="size-full" /></div>
        </div>
        <div className="absolute inset-0 [perspective:1100px]">
          {projects.map((p, i) => {
            const shot = p.shots[0]
            return (
              <div
                key={p.slug}
                data-pane={i}
                ref={(el) => { panes.current[i] = el }}
                className="ecran absolute bottom-[20%] left-1/2 w-[56%] origin-bottom cursor-pointer"
              >
                <img
                  src={shot.src}
                  srcSet={`${shot.small} ${shot.smallWidth}w, ${shot.src} ${shot.width}w`}
                  sizes="(min-width: 1024px) 21rem, 56vw"
                  width={shot.width}
                  height={shot.height}
                  alt=""
                  draggable={false}
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  className="aspect-[16/10] h-auto w-full rounded-[2.2%/3.5%] object-cover object-left-top"
                />
              </div>
            )
          })}
        </div>
      </div>

      <ul className="relative z-10 mt-6 flex max-w-[27rem] flex-wrap gap-x-5">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => show(i)}
              className={`min-h-11 border-b-[3px] text-base font-semibold ${i === active ? 'border-or text-texte' : 'border-transparent text-discret hover:border-trait hover:text-texte'}`}
            >
              {p.name}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-3 lg:min-h-[6.5rem]">
        <p className="max-w-[52ch] text-lg leading-snug">{t(project.pitch)}</p>
        <Link to={to(`/projects/${project.slug}`)} className="inline-flex min-h-11 items-center font-semibold text-accent lien">
          {t(ui.readCase)}<span className="sr-only">{t({ en: ': ', fr: ' : ' })}{project.name}</span>
        </Link>
      </div>
      <p className="mt-1 max-w-[56ch] text-[.9375rem] leading-snug text-discret">{t(profile.groundNote)}</p>
    </section>
  )
}
