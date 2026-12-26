import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Vercel donne le domaine du site pendant la construction. Avec un nom de domaine acheté, tout suit sans rien changer ici.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'abdy-mohameden.vercel.app'
const siteUrl = process.env.SITE_URL ?? `https://${domain}`

/** Pour `npm run preview` : une adresse inconnue reçoit la page 404, comme en ligne. */
const preview404: Plugin = {
  name: 'preview-404',
  configurePreviewServer: (server) => () => {
    server.middlewares.use((req, res, next) => {
      if (req.url?.split('?')[0].endsWith('.html')) return next()
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(readFileSync('dist/404.html'))
    })
  },
}

export default defineConfig(({ isPreview, isSsrBuild }) => ({
  appType: isPreview ? 'mpa' : 'spa',
  define: { __SITE_URL__: JSON.stringify(siteUrl), __BUILD_YEAR__: new Date().getFullYear() },
  build: { copyPublicDir: !isSsrBuild },
  plugins: [
    react(),
    tailwindcss(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl) },
    preview404,
  ],
}))
