import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vercel donne le domaine du site pendant la construction : il sert à l'image de partage.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const siteUrl = process.env.SITE_URL ?? (domain ? `https://${domain}` : '')

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl) },
  ],
})
