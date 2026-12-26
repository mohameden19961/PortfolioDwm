import type { ReactNode } from 'react'
import { ui } from '../data/ui'
import { useLang } from '../i18n'

/** Lien vers un autre site ou un PDF : s'ouvre dans un nouvel onglet et le dit aux lecteurs d'écran. */
export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  const { t } = useLang()
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span aria-hidden="true"> ↗</span>
      <span className="sr-only"> {t(ui.newTab)}</span>
    </a>
  )
}
