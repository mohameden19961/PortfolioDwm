import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type PointerEvent } from 'react'
import { certificates, SHEET, type Certificate } from '../data/certificates'
import { anchor } from '../data/search'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Dialog } from './Dialog'
import { ExternalLink } from './ExternalLink'

const COUNT = certificates.length
/** Rythme, en millisecondes. */
const TURN = 900
const STAY = 3500 // temps passé sur chaque feuille, rotation comprise
const STAY_CHOSEN = 8000 // temps laissé à une feuille choisie à la main
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT

/**
 * Place d'une feuille dans la file : 0 devant, 1 juste derrière, et ainsi de suite.
 * Entre la dernière place et 0, la feuille de devant glisse de côté et s'efface, puis revient au bout de la file.
 */
function pose(place: number) {
  const p = mod(place)
  const leaving = Math.max(0, p - (COUNT - 1)) // 1 devant, 0 au bout de la file
  const front = leaving > 0.5
  const depth = leaving ? (front ? 0 : COUNT - 1) : p
  const sink = front ? (1 - leaving) * 2 : 0
  return {
    transform: `translate(${(depth * 13 - sink * 16).toFixed(2)}%, ${(depth * -22 + sink * 34).toFixed(2)}%) scale(${(0.9 ** depth).toFixed(3)})`,
    zIndex: String(front ? 100 : Math.round((COUNT - depth) * 10)),
    opacity: leaving ? Math.abs(leaving * 2 - 1).toFixed(2) : '1',
    '--loin': (depth * 0.13).toFixed(2),
    '--devant': front ? '1' : Math.max(0, 1 - depth).toFixed(2),
  }
}
const START = certificates.map((_, i) => pose(i) as CSSProperties)

function Row({ certificate: c, active, bar, onOpen, onPoint }: { certificate: Certificate; active: boolean; bar: { running?: boolean; stay: number; turn: number; onEnd: () => void }; onOpen: () => void; onPoint: () => void }) {
  const { t } = useLang()
  const wait = useRef(0)
  useEffect(() => () => clearTimeout(wait.current), [])
  return (
    <li
      id={anchor('certificate', c.slug)}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') wait.current = window.setTimeout(onPoint, 140) }}
      onPointerLeave={() => clearTimeout(wait.current)}
      onFocus={onPoint}
      className="relative border-t border-trait py-3"
    >
      {active && <span key={bar.turn} data-running={bar.running} onAnimationEnd={bar.onEnd} className="temps temps-haut" style={{ '--temps': `${bar.stay}ms` } as CSSProperties} />}
      <button type="button" aria-haspopup="dialog" onClick={onOpen} className="group flex min-h-11 w-full items-center gap-3 text-left text-lg leading-snug font-semibold">
        <span className="text-accent lien group-hover:decoration-[3px]">{t(c.title)}</span>
      </button>
      <p className="text-discret">{t(c.issuer)}. {t(c.date)}.</p>
      {c.check && <ExternalLink href={c.check.url} className="inline-flex min-h-11 items-center gap-1 text-accent lien">{t(ui.checkAt)} {c.check.name}</ExternalLink>}
    </li>
  )
}

/**
 * Les certificats, debout l'un derrière l'autre. La file avance seule, et laisse plus de temps à celui qu'on choisit.
 * La liste à côté montre toujours tout : personne n'a besoin d'attendre pour savoir ce qu'il y a.
 */
export function Certificates() {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  const auto = useSyncExternalStore(() => () => {}, () => !calm(), () => false)
  const [stay, setStay] = useState(STAY)
  const [turn, setTurn] = useState(0) // relance le trait, même si la même feuille est choisie deux fois
  const [held, setHeld] = useState(false)
  const [over, setOver] = useState(false)
  const [focused, setFocused] = useState(false)
  const [seen, setSeen] = useState(false)
  const [open, setOpen] = useState<Certificate>()
  const stage = useRef<HTMLDivElement>(null)
  const sheets = useRef<(HTMLDivElement | null)[]>([])
  const place = useRef(0) // avance de la file : la feuille `place` est devant
  const frame = useRef(0)
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)

  const draw = useCallback(() => {
    sheets.current.forEach((el, i) => {
      if (!el) return
      for (const [name, value] of Object.entries(pose(i - place.current))) el.style.setProperty(name === 'zIndex' ? 'z-index' : name, value)
    })
  }, [])

  const show = useCallback((index: number, time = STAY_CHOSEN) => {
    setActive(index)
    setStay(time)
    setTurn((n) => n + 1)
    cancelAnimationFrame(frame.current)
    const from = place.current
    const target = index + Math.round((from - index) / COUNT) * COUNT
    const start = performance.now()
    const tick = (now: number) => {
      const p = calm() ? 1 : Math.min(1, (now - start) / TURN)
      place.current = from + (target - from) * (1 - (1 - p) ** 3)
      draw()
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    tick(start)
  }, [draw])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.5 })
    observer.observe(el)
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current) }
  }, [])

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    cancelAnimationFrame(frame.current)
    setHeld(true)
    drag.current = { x: e.clientX, from: place.current, moved: false }
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 6) return
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId)
    d.moved = true
    place.current = d.from - (dx / e.currentTarget.clientWidth) * 2
    draw()
  }
  const up = (e: PointerEvent) => {
    const d = drag.current
    drag.current = null
    setHeld(false)
    if (!d) return
    if (d.moved) return show(mod(Math.round(place.current + Math.sign(place.current - d.from) * 0.3)))
    const sheet = (e.target as HTMLElement).closest<HTMLElement>('[data-sheet]')
    if (!sheet) return show(active)
    const index = Number(sheet.dataset.sheet)
    show(index)
    if (index === active) setOpen(certificates[index])
  }
  const cancel = () => {
    if (drag.current) show(active, stay)
    drag.current = null
    setHeld(false)
  }

  const running = auto && seen && !over && !focused && !held && !open
  return (
    <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div
        ref={stage}
        aria-hidden="true"
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(true) }}
        onPointerLeave={() => { cancel(); setOver(false) }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        className="relative mx-auto aspect-[100/85] w-full max-w-[40rem] cursor-grab touch-pan-y select-none active:cursor-grabbing lg:order-2 lg:max-w-none"
      >
        {certificates.map((c, i) => (
          <div key={c.slug} data-sheet={i} ref={(el) => { sheets.current[i] = el }} style={START[i]} className="feuille absolute bottom-[19%] left-[6%] w-[70%] origin-bottom cursor-pointer">
            <span className="ombre" />
            <img
              src={c.small}
              width={SHEET.smallWidth}
              height={Math.round((SHEET.smallWidth * SHEET.height) / SHEET.width)}
              alt=""
              draggable={false}
              loading="lazy"
              decoding="async"
              className="relative h-auto w-full"
            />
          </div>
        ))}
      </div>

      <ul
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOver(true) }}
        onPointerLeave={() => setOver(false)}
        onFocus={(e: FocusEvent) => setFocused(e.target.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
      >
        {certificates.map((c, i) => (
          <Row
            key={c.slug}
            certificate={c}
            active={i === active}
            bar={{ running: auto ? running : undefined, stay, turn, onEnd: () => show(mod(active + 1), STAY) }}
            onPoint={() => { if (i !== active) show(i) }}
            onOpen={() => { show(i); setOpen(c) }}
          />
        ))}
      </ul>

      {open && (
        <Dialog title={t(open.title)} shape={SHEET.width / SHEET.height} around="13rem" onClose={() => setOpen(undefined)}>
          <img src={open.src} width={SHEET.width} height={SHEET.height} lang={open.lang} alt={`${t(ui.certificateOf)} ${t(open.title)}, ${t(open.issuer)}, ${t(open.date)}`} className="h-auto w-full bg-white" />
          <div className="grid gap-x-6 px-4 py-3 sm:px-5">
            <p>{t(open.about)}</p>
            {open.note && <p className="text-discret">{t(open.note)}</p>}
            <p className="flex flex-wrap gap-x-6">
              {open.check && <ExternalLink href={open.check.url} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent lien">{t(ui.checkAt)} {open.check.name}</ExternalLink>}
              <ExternalLink href={open.src} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent sm:hidden lien">{t(ui.fullImage)}</ExternalLink>
            </p>
          </div>
        </Dialog>
      )}
    </div>
  )
}
