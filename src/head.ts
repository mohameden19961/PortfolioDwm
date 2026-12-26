import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { profile } from './data/profile'
import { projects } from './data/projects'
import { ui } from './data/ui'
import { splitPath, withLang, type Lang } from './i18n'

/** Les adresses du site, sans la langue. Chacune existe en anglais et en français. */
export const routes = ['/', ...projects.map((p) => `/projects/${p.slug}`)]

const LOCALE = { en: 'en_US', fr: 'fr_FR' }
const escape = (text: string) => text.replace(/[&"<>]/g, (c) => `&#${c.charCodeAt(0)};`)
export const url = (path: string, lang: Lang) => __SITE_URL__ + withLang(path, lang)

/** Titre et description d'une page : ce que Google affiche dans ses résultats. */
export function pageText(pathname: string) {
  const { lang, path } = splitPath(pathname)
  const project = projects.find((p) => path === `/projects/${p.slug}`)
  if (project) {
    const by = { en: 'a project by', fr: 'un projet d’' }[lang]
    return {
      title: `${project.name}, ${by}${lang === 'fr' ? '' : ' '}${profile.name}`,
      description: `${project.pitch[lang]} ${ui.myRole[lang]}${lang === 'fr' ? ' : ' : ': '}${project.role[lang]}.`,
    }
  }
  if (path === '/') return { title: profile.search.title[lang], description: profile.search.description[lang] }
  return { title: ui.notFoundTitle[lang], description: ui.notFoundText[lang] }
}

/** Les balises d'en-tête propres à une page. `data-page` permet de les remplacer quand on change de page. */
export function pageTags(pathname: string) {
  const { lang, path } = splitPath(pathname)
  const { title, description } = pageText(pathname)
  const meta = (kind: 'name' | 'property', key: string, content: string) => `<meta data-page ${kind}="${key}" content="${escape(content)}" />`
  const alternate = (hreflang: string, l: Lang) => `<link data-page rel="alternate" hreflang="${hreflang}" href="${url(path, l)}" />`
  const tags = [meta('name', 'description', description)]
  if (!routes.includes(path)) return [...tags, meta('name', 'robots', 'noindex')].join('\n    ')
  return [
    ...tags,
    `<link data-page rel="canonical" href="${url(path, lang)}" />`,
    alternate('en', 'en'), alternate('fr', 'fr'), alternate('x-default', 'en'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url(path, lang)),
    meta('property', 'og:locale', LOCALE[lang]),
  ].join('\n    ')
}

/** Met à jour la langue, le titre et les balises quand on change de page sans recharger. */
export function useHead() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.documentElement.lang = splitPath(pathname).lang
    document.title = pageText(pathname).title
    document.head.querySelectorAll('[data-page]').forEach((tag) => tag.remove())
    document.head.insertAdjacentHTML('beforeend', pageTags(pathname))
  }, [pathname])
}
