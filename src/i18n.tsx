import { useLocation } from 'react-router'

export type Lang = 'en' | 'fr'
/** Un texte dans les deux langues du site. */
export type Text = { en: string; fr: string }

/** L'anglais est à la racine (/), le français sous /fr. Sépare la langue du reste de l'adresse. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const lang = /^\/fr(?=\/|$)/.test(pathname) ? 'fr' : 'en'
  return { lang, path: (lang === 'fr' ? pathname.slice(3) : pathname).replace(/\/$/, '') || '/' }
}
export const withLang = (path: string, lang: Lang) => (lang === 'fr' ? `/fr${path === '/' ? '' : path}` : path)

export function useLang() {
  const { lang, path } = splitPath(useLocation().pathname)
  // En français, « : ; ? ! » et les guillemets ne doivent jamais se retrouver seuls au bord d'une ligne.
  const t = (text: Text) => (lang === 'fr' ? text.fr.replace(/ (?=[:;?!»])|(?<=«) /g, '\u00a0') : text.en)
  const to = (p: string) => withLang(p, lang)
  const other = withLang(path, lang === 'fr' ? 'en' : 'fr')
  return { lang, path, t, to, other }
}

/** Nombre écrit dans la langue de la page. En français, l'espace fine se voit mal : on prend une espace normale insécable. */
export const formatNumber = (n: number, lang: Lang) => n.toLocaleString(lang, { maximumFractionDigits: 1 }).replace(/\u202f/g, '\u00a0')
