import type { Shot as ShotData } from '../data/projects'
import { useLang } from '../i18n'

export function Shot({ shot, sizes, eager = false, className = '' }: { shot: ShotData; sizes: string; eager?: boolean; className?: string }) {
  const { t } = useLang()
  return (
    <img
      src={shot.src}
      srcSet={shot.small ? `${shot.small} ${shot.smallWidth}w, ${shot.src} ${shot.width}w` : undefined}
      sizes={shot.small ? sizes : undefined}
      width={shot.width}
      height={shot.height}
      alt={t(shot.alt)}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`h-auto w-full rounded-lg border border-trait ${className}`}
    />
  )
}
