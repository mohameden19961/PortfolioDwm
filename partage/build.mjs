// Dessine l'image montrée quand on partage la page d'un projet (WhatsApp, LinkedIn, Facebook, X) : `node partage/build.mjs`.
// Celle de l'accueil est l'affiche en 3D, recomposée en largeur : partage/accueil.py.
// Il faut Playwright sur la machine ; les images prêtes sont dans public/partage, donc `npm run build` n'en a pas besoin.
//
// Règles suivies :
// - 1200 × 630 px et moins de 300 ko, pour que WhatsApp affiche l'image ;
// - le nom et le sujet tiennent dans le carré du centre (630 px), car WhatsApp peut couper les côtés ;
// - rien d'important en bas à gauche, où X écrit le titre ;
// - peu de mots, 48 px au moins : l'image est souvent vue à 360 px de large.
//
// Les réseaux gardent une image tant que son adresse ne change pas : après un nouveau dessin, changer VERSION ici, dans accueil.py et dans src/head.ts.
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync } from 'node:fs'

const { chromium } = createRequire(import.meta.url)('playwright')
const VERSION = 2
const root = new URL('..', import.meta.url)
const data = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root), 'base64')}`
const WHITE = '#fff', NAVY = '#0a1b38'

/** Le nom, la couleur du projet (la même que sur le site) et sa capture. */
const projects = {
  'mauritanie-explorer': ['Mauritanie Explorer', '#1f7f45', 'mauritanie-1', WHITE],
  pharmacie: ['Pharmacie', '#1071bc', 'pharmacie-1', WHITE],
  'humanity-2046': ['Humanity 2046', '#dfae14', 'humanity-1', NAVY],
  'gravity-lab': ['Gravity Lab', '#7a5af0', 'gravity-1', WHITE],
  'litha-coffee-loader': ['Litha Coffee Loader', '#c0600a', 'litha-1', WHITE],
  cinescope: ['CinéScope', '#d42f5c', 'cinescope-1', WHITE],
}

/** L'Œil du Sahara, avec les mêmes ondes que src/components/Richat.tsx. */
function richat(style, strength = 1) {
  const ring = (base) => {
    const points = Array.from({ length: 160 }, (_, i) => {
      const angle = (i / 160) * Math.PI * 2, a = angle + (500 - base) / 620
      const r = base * (0.95 + 0.035 * Math.sin(2 * a + 0.6) + 0.022 * Math.sin(3 * a + 2.1) + 0.011 * Math.sin(7 * a + 1.2) + 0.007 * Math.sin(13 * a + 4))
      return `${(500 + r * Math.cos(angle)).toFixed(1)} ${(500 + r * 0.95 * Math.sin(angle)).toFixed(1)}`
    })
    return `M${points.join('L')}Z`
  }
  const fills = [[492, 0.04], [442, 0.04], [398, 0.04], [342, 0.05], [282, 0.08], [226, 0.12], [178, 0.15]]
  return `<svg viewBox="0 0 1000 1000" style="${style}">
    ${fills.map(([r, o]) => `<path d="${ring(r)}" fill="#fff" fill-opacity="${o * strength}"/>`).join('')}
    <g fill="none" stroke="#fff" stroke-width="1.3" opacity=".32">${[468, 420, 370, 312, 254, 202].map((r, i) => `<path d="${ring(r)}" ${i % 3 === 1 ? 'stroke-dasharray="3 8"' : ''}/>`).join('')}</g>
  </svg>`
}

const css = `
  @font-face { font-family: Schibsted; font-weight: 400 900; src: url(${data('node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2', 'font/woff2')}) }
  * { margin: 0; box-sizing: border-box }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; font-family: Schibsted }
  body > * { position: absolute }
  h1 { inset-inline: 0; text-align: center; font-weight: 800; letter-spacing: -.035em; line-height: 1; white-space: nowrap }
  p { font-weight: 700; letter-spacing: -.02em; line-height: 1.08; white-space: nowrap }`

const project = ([name, color, shot, ink]) => `<style>${css} body { background: ${color}; color: ${ink} }</style>
  ${richat('left: -50px; top: -120px; width: 1300px', 1.1)}
  <h1 style="top: 44px; font-size: ${name.length > 14 ? 66 : 84}px; line-height: 92px">${name}</h1>
  <p style="inset-inline: 0; text-align: center; top: 145px; font-size: 48px; font-weight: 500">Abdy Mohameden</p>
  <img src="${data(`src/assets/projects/${shot}.webp`, 'image/webp')}" style="left: 190px; top: 240px; width: 820px; border-radius: 20px; box-shadow: 0 0 0 8px rgb(255 255 255 / .28), 0 24px 70px rgb(5 14 40 / .45)">`

mkdirSync(new URL('public/partage', root), { recursive: true })
const browser = await chromium.launch()
await Promise.all(Object.entries(projects).map(async ([slug, info]) => {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.setContent(project(info))
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]))
  await page.screenshot({ path: new URL(`public/partage/${slug}-${VERSION}.jpg`, root).pathname, type: 'jpeg', quality: 88 })
}))
await browser.close()
