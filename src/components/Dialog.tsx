import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

type Props = {
  title: string
  /** Nom lu par les lecteurs d'écran, s'il doit en dire plus que le titre. */
  label?: string
  /** Largeur divisée par hauteur du contenu : la fenêtre est la plus grande possible sans dépasser l'écran. */
  shape: number
  /** Hauteur prise par ce qui entoure le contenu. */
  around?: string
  onOpen?: (el: HTMLDialogElement) => void
  onClose: () => void
  children: ReactNode
}

/** Fenêtre par-dessus la page. Échap, le bouton ou un clic à côté la ferment, et le focus revient où il était. */
export function Dialog({ title, label = title, shape, around, onOpen, onClose, children }: Props) {
  const { t } = useLang()
  const dialog = useRef<HTMLDialogElement>(null)
  const opened = useRef(onOpen)
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    el.showModal()
    opened.current?.(el)
    // La page derrière ne défile pas sous la fenêtre.
    const still = (e: WheelEvent) => { if (!e.ctrlKey && el.scrollHeight <= el.clientHeight) e.preventDefault() }
    el.addEventListener('wheel', still, { passive: false })
    return () => {
      el.removeEventListener('wheel', still)
      el.close()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
      className="cinema"
      style={{ '--forme': shape, '--autour': around } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-4 sm:pl-5">
        <p className="text-lg leading-tight font-semibold">{title}</p>
        <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 rounded-full border border-trait px-5 font-semibold hover:border-accent hover:text-accent">{t(ui.close)}</button>
      </div>
      {children}
    </dialog>
  )
}
