import { useLocation } from 'react-router'

export type Lang = 'en' | 'fr'
/** Un texte dans les deux langues du site. */
export type Text = { en: string; fr: string }

/** L'anglais est à la racine (/), le français sous /fr. */
export function useLang() {
  const { pathname } = useLocation()
  const lang: Lang = pathname === '/fr' || pathname.startsWith('/fr/') ? 'fr' : 'en'
  const t = (text: Text) => text[lang]
  const to = (path: string) => (lang === 'fr' ? `/fr${path === '/' ? '' : path}` : path)
  const bare = lang === 'fr' ? pathname.slice(3) || '/' : pathname
  const other = lang === 'fr' ? bare : `/fr${bare === '/' ? '' : bare}`
  return { lang, t, to, other }
}
