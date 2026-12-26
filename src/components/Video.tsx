import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Project, Video } from '../data/projects'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

/** Lecteur du navigateur. La vidéo ne se télécharge que si la personne la lance. */
export function VideoPlayer({ video, name, className = '' }: { video: Video; name: string; className?: string }) {
  const { t } = useLang()
  return (
    <video
      controls
      playsInline
      lang={video.lang}
      preload="none"
      poster={video.poster}
      width={video.width}
      height={video.height}
      aria-label={`${t(ui.videoOf)} ${name}`}
      className={`block h-auto w-full bg-[#0a1428] ${className}`}
      style={{ aspectRatio: `${video.width} / ${video.height}` }}
    >
      <source src={video.src} type="video/mp4" />
      <a href={video.src}>{t(ui.watchVideo)}</a>
    </video>
  )
}

/** Bouton « Voir la vidéo » : elle s'ouvre par-dessus la page, sans quitter le site. */
export function VideoButton({ project, className = '' }: { project: Project; className?: string }) {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(false)
  const { video, name } = project
  if (!video) return null
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={className}>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="size-5 shrink-0"><path d="M8 4.8v14.4a.8.8 0 0 0 1.2.7l11.5-7.2a.8.8 0 0 0 0-1.4L9.2 4.1a.8.8 0 0 0-1.2.7Z" /></svg>
        <span>{t(ui.watchVideo)}<span className="sr-only">{t({ en: ': ', fr: ' : ' })}{name}</span> <span className="font-normal">({video.minutes} min{video.lang !== lang && `, ${t(ui.videoIn[video.lang])}`})</span></span>
      </button>
      {open && <VideoDialog video={video} name={name} onClose={() => setOpen(false)} />}
    </>
  )
}

function VideoDialog({ video, name, onClose }: { video: Video; name: string; onClose: () => void }) {
  const { t } = useLang()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current
    if (!el) return
    el.showModal()
    // Le clic sur « Voir la vidéo » autorise la lecture avec le son. Si le navigateur refuse, le bouton lecture reste là.
    el.querySelector('video')?.play().catch(() => {})
    // La page derrière ne défile pas sous la vidéo.
    const still = (e: WheelEvent) => { if (!e.ctrlKey) e.preventDefault() }
    el.addEventListener('wheel', still, { passive: false })
    return () => {
      el.removeEventListener('wheel', still)
      el.close()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      aria-label={`${t(ui.videoOf)} ${name}`}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}
      className="cinema"
      style={{ '--forme': video.width / video.height } as CSSProperties}
    >
      <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-4 sm:pl-5">
        <p className="text-lg font-semibold">{name}</p>
        <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 rounded-full border border-trait px-5 font-semibold hover:border-accent hover:text-accent">{t(ui.close)}</button>
      </div>
      <VideoPlayer video={video} name={name} />
    </dialog>
  )
}
