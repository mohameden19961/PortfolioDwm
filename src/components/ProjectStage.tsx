import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Richat } from './Richat'

const STEP = 360 / projects.length
/** Rythme du plateau, en millisecondes. */
const TURN = 800 // durée d'une rotation
const STAY = 3000 // temps passé sur chaque projet, rotation comprise
const STAY_CHOSEN = 8000 // temps laissé à un projet choisi à la main
const rad = (deg: number) => (deg * Math.PI) / 180
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Un plateau tournant : les écrans des projets sont posés sur l'Œil du Sahara.
 * Il tourne tout seul, un projet après l'autre. Choisir un nom, toucher un écran ou le faire glisser
 * amène un projet devant. Il attend quand la souris ou le clavier est dessus, ou quand on ne le voit pas.
 */
export function ProjectStage() {
  const { t, to } = useLang()
  const navigate = useNavigate()
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(() => !calm())
  const [stay, setStay] = useState(STAY)
  const [turn, setTurn] = useState(0) // relance le trait, même si le même projet est choisi deux fois
  const [over, setOver] = useState(false)
  const [focused, setFocused] = useState(false)
  const [held, setHeld] = useState(false)
  const [seen, setSeen] = useState(true)
  const stage = useRef<HTMLDivElement>(null)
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

  const turnTo = useCallback((target: number, duration = TURN) => {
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

  /** Amène le projet devant par le chemin le plus court, et l'y laisse un moment. */
  const show = useCallback((index: number, time = STAY_CHOSEN) => {
    setActive(index)
    setStay(time)
    setTurn((n) => n + 1)
    const target = -index * STEP
    turnTo(target + Math.round((angle.current - target) / 360) * 360)
  }, [turnTo])

  useEffect(() => {
    // Tour d'entrée.
    if (calm()) draw()
    else {
      angle.current = -STEP * 1.5
      draw()
      turnTo(0, 1300)
    }
    return () => cancelAnimationFrame(frame.current)
  }, [draw, turnTo])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const running = playing && seen && !over && !focused && !held
  // La souris posée sur un écran, un nom ou le texte met en attente. Le doigt, lui, ne « survole » pas.
  const hover = {
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse') setOver(true) },
    onPointerLeave: () => setOver(false),
  }

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    cancelAnimationFrame(frame.current)
    setHeld(true)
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
    setHeld(false)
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
    if (drag.current) show(active, stay)
    drag.current = null
    setHeld(false)
  }

  const project = projects[active]
  return (
    <section aria-label={t(ui.preview)} className="relative">
      <button
        type="button"
        onClick={() => setPlaying(!playing)}
        aria-label={t(playing ? ui.pauseTour : ui.playTour)}
        title={t(playing ? ui.pauseTour : ui.playTour)}
        className="absolute top-0 right-0 z-10 grid size-11 motion-reduce:hidden place-items-center rounded-full border border-trait bg-fond text-texte hover:border-accent hover:text-accent"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="currentColor">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 4.5v15l12-7.5z" />}
        </svg>
      </button>
      <div
        ref={stage}
        aria-hidden="true"
        onPointerEnter={hover.onPointerEnter}
        onPointerLeave={() => { cancel(); setOver(false) }}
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

      <div
        {...hover}
        onFocus={(e: FocusEvent) => setFocused(e.target.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        className="relative z-10 mt-6"
      >
        <ul className="flex max-w-[27rem] flex-wrap gap-x-5">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => show(i)}
                className={`relative min-h-11 border-b-[3px] text-base font-semibold ${i === active ? 'border-trait text-texte' : 'border-transparent text-discret hover:border-trait hover:text-texte'}`}
              >
                {p.name}
                {i === active && (
                  <span
                    key={turn}
                    data-running={playing ? running : undefined}
                    onAnimationEnd={() => show((active + 1) % projects.length, STAY)}
                    className="temps"
                    style={{ '--temps': `${stay}ms` } as CSSProperties}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
        <div aria-live={running ? 'off' : 'polite'} className="mt-3">
          <div className="grid max-w-[52ch] text-lg leading-snug">
            <p className="[grid-area:1/1]">{t(project.pitch)}</p>
            {/* Les autres textes, invisibles, gardent la hauteur du plus long : la page ne bouge pas quand le projet change. */}
            {projects.map((p) => <p key={p.slug} aria-hidden="true" className="invisible [grid-area:1/1]">{t(p.pitch)}</p>)}
          </div>
          <Link to={to(`/projects/${project.slug}`)} className="inline-flex min-h-11 items-center font-semibold text-accent lien">
            {t(ui.readCase)}<span className="sr-only">{t({ en: ': ', fr: ' : ' })}{project.name}</span>
          </Link>
        </div>
      </div>
      <p className="mt-1 max-w-[56ch] text-[.9375rem] leading-snug text-discret">{t(profile.groundNote)}</p>
    </section>
  )
}
