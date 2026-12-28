// Écrit chaque page du site en HTML complet : les moteurs de recherche la lisent sans exécuter le JavaScript,
// et le visiteur voit le contenu tout de suite. Lancé par `npm run build`, après Vite.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { notFound, pages, robots, sitemap } from './node_modules/.prerender/entry-server.js'

const template = readFileSync('dist/index.html', 'utf8')

/** Remplace un repère du modèle, et s'arrête s'il manque : mieux vaut une construction ratée qu'une page vide. */
function put(html, mark, value) {
  if (html.split(mark).length !== 2) throw new Error(`Repère introuvable ou en double dans index.html : ${mark}`)
  return html.replace(mark, () => value)
}

function write(file, html) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

const withHead = (html, { title, head }) => put(put(html, '<title>Abdy Mohameden</title>', `<title>${title}</title>`), '<!--head-->', head)

for (const page of pages) {
  const image = /<meta property="og:image" content="https?:\/\/[^/]+([^"]+)"/.exec(page.head)?.[1]
  if (!image || !existsSync(`dist${image}`)) throw new Error(`Image de partage absente pour ${page.path} : ajouter la page dans partage/build.mjs, puis lancer node partage/build.mjs`)
  let html = withHead(template, page)
  html = put(html, '<html lang="en"', `<html lang="${page.lang}"`)
  html = put(html, '<div id="root"></div>', `<div id="root">${page.body}</div>`)
  html = html.replace(/\s*<noscript>[\s\S]*?<\/noscript>/, '')
  write(`dist${page.path === '/' ? '/index' : page.path}.html`, html)
}
write('dist/404.html', withHead(template, notFound))
write('dist/robots.txt', robots)
write('dist/sitemap.xml', sitemap)
console.log(`${pages.length} pages écrites en HTML, plus 404.html, robots.txt et sitemap.xml`)
