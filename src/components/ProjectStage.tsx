import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type PointerEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { profile } from '../data/profile'
import { projects as all } from '../data/projects'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Richat } from './Richat'
import { calm, timeIsUp } from '../motion'

/** Le plateau commence par Pharmacie : son bleu est proche de celui du site. Les autres gardent leur ordre. */
const FIRST = 'pharmacie'
const projects = [...all].sort((a, b) => Number(b.slug === FIRST) - Number(a.slug === FIRST))
const STEP = 360 / projects.length
/** Rythme du plateau, en millisecondes. */
const TURN = 800 // durée d'une rotation
const STAY = 3000 // temps passé sur chaque projet, rotation comprise
const STAY_CHOSEN = 8000 // temps laissé à un projet choisi à la main
const rad = (deg: number) => (deg * Math.PI) / 180

/** Place d'un écran sur l'ellipse, selon son angle : 0 devant, 180 au fond. */
function pose(deg: number) {
  const a = rad(deg)
  const near = (Math.cos(a) + 1) / 2 // 1 devant, 0 au fond
  const scale = 0.46 + 0.54 * near ** 1.2
  return {
    transform: `translate(-50%, 0) translate(${(Math.sin(a) * 60).toFixed(2)}%, ${(-(1 - near) * 94).toFixed(2)}%) scale(${scale.toFixed(3)}) rotateY(${(Math.sin(a) * -26).toFixed(1)}deg)`,
    zIndex: String(Math.round(near * 100)),
    '--loin': ((1 - near) * 0.62).toFixed(2),
  }
}
/** Places de départ, écrites dans la page : le plateau est complet dès le premier affichage. */
const START = projects.map((_, i) => pose(i * STEP) as CSSProperties)

/**
 * Un plateau tournant : les écrans des projets sont posés sur l'Œil du Sahara.
 * Il tourne tout seul, un projet après l'autre. Choisir un nom, toucher un écran ou le faire glisser
 * amène un projet devant, et le sol prend la couleur de ce projet. Il attend quand la souris ou le clavier est dessus, ou quand on ne le voit pas.
 */
export function ProjectStage() {
  const { t, to } = useLang()
  const navigate = useNavigate()
  const [active, setActive] = useState(0)
  const auto = useSyncExternalStore(() => () => {}, () => !calm(), () => false)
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
      for (const [name, value] of Object.entries(pose(i * STEP + angle.current))) pane.style.setProperty(name === 'zIndex' ? 'z-index' : name, value)
    })
    if (ground.current) ground.current.style.transform = `rotate(${(-angle.current).toFixed(2)}deg)`
  }, [])

  const turnTo = useCallback((target: number) => {
    cancelAnimationFrame(frame.current)
    const from = angle.current
    if (calm()) {
      angle.current = target
      draw()
      return
    }
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / TURN)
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

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new IntersectionObserver((entries) => setSeen(entries[entries.length - 1].isIntersecting), { threshold: 0.35 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const running = auto && seen && !over && !focused && !held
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
    <section aria-label={t(ui.preview)} className="min-w-0 max-sm:order-1">
      <div
        ref={stage}
        aria-hidden="true"
        onPointerEnter={hover.onPointerEnter}
        onPointerLeave={() => { cancel(); setOver(false) }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        className="relative mx-auto aspect-[100/68] cursor-grab touch-pan-y max-lg:max-w-[36rem] max-sm:left-1/2 max-sm:aspect-[100/62] max-sm:w-[116vw] max-sm:max-w-none max-sm:-translate-x-1/2 select-none active:cursor-grabbing"
      >
        <div style={{ '--teinte': project.color } as CSSProperties} className="sol absolute top-[55%] left-1/2 aspect-square w-[116%] -translate-x-1/2 -translate-y-1/2 scale-y-[.48]">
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
                style={START[i]}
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
        className="relative z-10 max-sm:-mt-6 sm:mt-6"
      >
        {/* Sur téléphone, des traits à la place des noms : le nom du projet affiché est écrit dessous. */}
        <ul className="flex gap-x-1.5 sm:flex-wrap sm:gap-x-5 max-md:max-w-[27rem] max-sm:max-w-none md:max-lg:flex-nowrap md:max-lg:justify-between md:max-lg:gap-x-2 lg:max-xl:max-w-[27rem] xl:-mr-8 xl:flex-nowrap xl:justify-between xl:gap-x-2">
          {projects.map((p, i) => (
            <li key={p.slug} className="max-sm:flex-1">
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => show(i)}
                className={`relative min-h-11 border-b-[3px] text-base font-semibold whitespace-nowrap max-sm:w-full md:max-lg:text-[.9375rem] md:max-lg:tracking-[-.015em] xl:text-sm xl:tracking-[-.015em] ${i === active ? 'border-trait text-texte' : 'border-transparent text-discret hover:border-trait hover:text-texte max-sm:border-colonne'}`}
              >
                <span className="max-sm:sr-only">{p.name}</span>
                {i === active && (
                  <span
                    key={turn}
                    data-running={auto ? running : undefined}
                    onAnimationEnd={(e) => { if (timeIsUp(e, stay)) show((active + 1) % projects.length, STAY) }}
                    className="temps"
                    style={{ '--temps': `${stay}ms` } as CSSProperties}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
        <div aria-live={running ? 'off' : 'polite'} className="mt-3 max-sm:mt-1 max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-x-2">
          <p className="font-bold tracking-tight whitespace-nowrap max-[359px]:text-base sm:hidden">{project.name}</p>
          <div className="grid max-w-[52ch] text-lg leading-snug max-sm:hidden">
            <p className="[grid-area:1/1]">{t(project.pitch)}</p>
            {/* Les autres textes, invisibles, gardent la hauteur du plus long : la page ne bouge pas quand le projet change. */}
            {projects.map((p) => <p key={p.slug} aria-hidden="true" className="invisible [grid-area:1/1]">{t(p.pitch)}</p>)}
          </div>
          <Link to={to(`/projects/${project.slug}`)} className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap text-accent max-[359px]:text-base lien">
            <span className="sm:hidden">{t(ui.caseStudy)}</span><span className="max-sm:hidden">{t(ui.readCase)}</span><span className="sr-only">{t({ en: ': ', fr: ' : ' })}{project.name}</span>
          </Link>
        </div>
      </div>
      <p className="mt-1 max-w-[56ch] text-[.9375rem] max-sm:hidden leading-snug text-discret">{t(profile.groundNote)}</p>
    </section>
  )
}
