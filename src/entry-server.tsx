import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import abdy from './assets/people/abdy-mohameden.webp'
import { App } from './App'
import { awards } from './data/journey'
import { profile } from './data/profile'
import { projects } from './data/projects'
import { pageTags, pageText, routes, url } from './head'
import { splitPath, withLang, type Lang } from './i18n'

// Utilisé seulement par prerender.mjs, pendant la construction du site.

const LANGS: Lang[] = ['en', 'fr']
const PERSON = `${url('/', 'en')}#abdy`

/** Données structurées (schema.org) : elles disent à Google qui est Abdy et ce que montre la page. */
function facts(pathname: string) {
  const { lang, path } = splitPath(pathname)
  const project = projects.find((p) => path === `/projects/${p.slug}`)
  const person = {
    '@type': 'Person',
    '@id': PERSON,
    name: profile.name,
    alternateName: 'mohameden19961',
    url: url('/', 'en'),
    image: __SITE_URL__ + abdy,
    jobTitle: profile.role[lang],
    sameAs: [profile.linkedin, profile.github],
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Institut Supérieur du Numérique', alternateName: 'SupNum', url: 'https://supnum.mr/' },
    address: { '@type': 'PostalAddress', addressLocality: 'Nouakchott', addressCountry: 'MR' },
    knowsLanguage: ['ar', 'fr', 'en'],
    award: awards.map((a) => `${a.place[lang]}, ${a.title}, ${a.event[lang]}`),
  }
  if (!project) {
    return [
      { '@type': 'WebSite', name: profile.name, url: url('/', 'en'), inLanguage: LANGS },
      { '@type': 'ProfilePage', url: url('/', lang), name: pageText(pathname).title, inLanguage: lang, mainEntity: person },
    ]
  }
  const { video } = project
  return [
    {
      '@type': 'CreativeWork',
      name: project.name,
      description: project.pitch[lang],
      url: url(path, lang),
      image: __SITE_URL__ + project.shots[0].src,
      inLanguage: lang,
      creator: { '@type': 'Person', '@id': PERSON, name: profile.name, url: url('/', 'en') },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [[profile.name, '/'], [project.name, path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url(p, lang) })),
    },
    video && {
      '@type': 'VideoObject',
      name: project.name,
      description: video.about[lang],
      thumbnailUrl: __SITE_URL__ + video.poster,
      contentUrl: __SITE_URL__ + video.src,
      uploadDate: video.published,
      duration: `PT${video.minutes}M`,
      inLanguage: video.lang,
    },
  ].filter(Boolean)
}

/** Toutes les pages du site, écrites en HTML. */
export const pages = LANGS.flatMap((lang) => routes.map((route) => {
  const path = withLang(route, lang)
  const html = renderToString(<StrictMode><StaticRouter location={path}><App /></StaticRouter></StrictMode>)
  // React place les préchargements d'images avant le contenu : leur place est dans l'en-tête.
  const preloads = /^(?:<link[^>]*>)*/.exec(html)![0]
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': facts(path) }).replace(/</g, '\\u003c')
  return {
    path,
    lang,
    title: pageText(path).title,
    head: `${pageTags(path)}\n    ${preloads}\n    <script type="application/ld+json">${data}</script>`,
    body: html.slice(preloads.length),
  }
}))

export const notFound = { title: pageText('/404').title, head: pageTags('/404') }

export const robots = `User-agent: *\nAllow: /\n\nSitemap: ${__SITE_URL__}/sitemap.xml\n`

export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.flatMap((lang) => routes.map((route) => `  <url>
    <loc>${url(route, lang)}</loc>
${LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(route, l)}" />`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${url(route, 'en')}" />
  </url>`)).join('\n')}
</urlset>
`
