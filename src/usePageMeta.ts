import { useEffect } from 'react'
import { useLang } from './i18n'

/** Titre de l'onglet, description et langue de la page. */
export function usePageMeta(title: string, description: string) {
  const { lang } = useLang()
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = title
    document.querySelector('meta[name=description]')?.setAttribute('content', description)
  }, [lang, title, description])
}
