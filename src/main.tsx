import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/schibsted-grotesk'
import './index.css'
import { App } from './App'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
// En ligne, la page est déjà écrite (voir prerender.mjs) : React la reprend sans la redessiner.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
