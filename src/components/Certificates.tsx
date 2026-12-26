import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FocusEvent, type PointerEvent } from 'react'
import { certificates, SHEET, type Certificate } from '../data/certificates'
import { anchor } from '../data/search'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { Dialog } from './Dialog'
import { ExternalLink } from './ExternalLink'
import { Water } from './Richat'

const COUNT = certificates.length
/** Rythme, en millisecondes. */
const TURN = 900
const STAY = 4500
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT

/**
 * Place d'une feuille dans la file : 0 devant, 1 juste derrière, et ainsi de suite.
 * Entre la dernière place et 0, la feuille de devant glisse dans l'eau, puis ressort au bout de la file.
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
  }
}
const START = certificates.map((_, i) => pose(i) as CSSProperties)

function Row({ certificate: c, active, bar, onOpen, onPoint }: { certificate: Certificate; active: boolean; bar: { running?: boolean; onEnd: () => void }; onOpen: () => void; onPoint: () => void }) {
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
      {active && <span data-running={bar.running} onAnimationEnd={bar.onEnd} className="temps temps-haut" style={{ '--temps': `${STAY}ms` } as CSSProperties} />}
      <button type="button" aria-haspopup="dialog" onClick={onOpen} className="group flex min-h-11 w-full items-center gap-3 text-left text-lg leading-snug font-semibold">
        <span className="text-accent lien group-hover:decoration-[3px]">{t(c.title)}</span>
      </button>
      <p className="text-discret">{t(c.issuer)}. {t(c.date)}.</p>
      {c.check && <ExternalLink href={c.check.url} className="inline-flex min-h-11 items-center gap-1 text-accent lien">{t(ui.checkAt)} {c.check.name}</ExternalLink>}
    </li>
  )
}

/**
 * Les certificats, posés sur l'eau l'un derrière l'autre. La file avance seule jusqu'à ce qu'on choisisse,
 * et la liste à côté montre toujours tout : personne n'a besoin d'attendre pour savoir ce qu'il y a.
 */
export function Certificates() {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  const motion = useSyncExternalStore(() => () => {}, () => !calm(), () => false)
  const [chosen, setChosen] = useState(false)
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

  const show = useCallback((index: number) => {
    setActive(index)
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
  const choose = (index: number) => { setChosen(true); show(index) }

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
    if (!d) return
    if (d.moved) return choose(mod(Math.round(place.current + Math.sign(place.current - d.from) * 0.3)))
    const sheet = (e.target as HTMLElement).closest<HTMLElement>('[data-sheet]')
    if (!sheet) return show(active)
    const index = Number(sheet.dataset.sheet)
    choose(index)
    if (index === active) setOpen(certificates[index])
  }
  const cancel = () => {
    if (drag.current) show(active)
    drag.current = null
  }

  const auto = motion && !chosen
  const running = auto && seen && !over && !focused && !open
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
        className="relative mx-auto aspect-[100/76] w-full max-w-[40rem] cursor-grab touch-pan-y select-none active:cursor-grabbing lg:order-2 lg:max-w-none"
      >
        <div className="absolute top-[74%] left-1/2 aspect-square w-[112%] -translate-x-1/2 -translate-y-1/2 scale-y-[.34]">
          <Water className="size-full" />
          {/* Une onde part du pied de la feuille qui vient d'arriver devant. */}
          <span key={active} className="onde" /><span key={`${active}-2`} className="onde onde-2" />
        </div>
        {certificates.map((c, i) => (
          <div key={c.slug} data-sheet={i} ref={(el) => { sheets.current[i] = el }} style={START[i]} className="feuille absolute bottom-[21%] left-[9%] w-[61%] origin-bottom cursor-pointer">
            {[false, true].map((reflection) => (
              <img
                key={String(reflection)}
                src={c.small}
                width={SHEET.smallWidth}
                height={Math.round((SHEET.smallWidth * SHEET.height) / SHEET.width)}
                alt=""
                draggable={false}
                loading="lazy"
                decoding="async"
                className={reflection ? 'reflet' : 'h-auto w-full'}
              />
            ))}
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
            bar={{ running: auto ? running : undefined, onEnd: () => show(mod(active + 1)) }}
            onPoint={() => { if (i !== active) show(i) }}
            onOpen={() => { choose(i); setOpen(c) }}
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
