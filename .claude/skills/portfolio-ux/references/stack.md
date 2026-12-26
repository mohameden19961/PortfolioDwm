# Stack : React + Vite + Tailwind CSS v4

Recette compilée le 26 décembre 2026 avec Node 22 : Vite 8.4, React 19.3, Tailwind CSS 4.3, TypeScript 7.1. Vérifier les versions avec `npm view <paquet> version` avant de reprendre.

## Installer

```bash
npm create vite@latest portfolio -- --template react-ts --no-interactive
```

```bash
npm i tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

Tailwind v4 se configure dans le CSS. Ne pas créer `tailwind.config.js` ni utiliser `@tailwind base` : c'est la syntaxe de la v3.

## Thème

Nommer les couleurs selon leur rôle, pas leur teinte : on change ensuite tout le site en un endroit. La palette ci-dessous sert à démarrer et doit être remplacée par celle de la personne.

```css
/* src/index.css */
@import "tailwindcss";
@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));

@theme inline {
  --color-fond: var(--fond);
  --color-surface: var(--surface);
  --color-texte: var(--texte);
  --color-discret: var(--discret);
  --color-accent: var(--accent);
  --color-sur-accent: var(--sur-accent);
}

:root {
  --fond: #fbfbf9; --surface: #ffffff; --texte: #1a1a18;
  --discret: #5c5c57; --accent: #0f5e4a; --sur-accent: #ffffff;
  color-scheme: light;
}
[data-theme=dark] {
  --fond: #121311; --surface: #1b1d1a; --texte: #f0f0ea;
  --discret: #a9aba3; --accent: #7fd1b5; --sur-accent: #0c1f19;
  color-scheme: dark;
}

@layer base {
  html { scroll-behavior: smooth; scroll-padding-top: 5rem; }
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, ::before, ::after {
      animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: .01ms !important;
    }
  }
}
```

Contrastes mesurés sur le fond : texte 16,8 (clair) et 16,3 (sombre), texte discret 6,5 et 8,0, texte sur accent 7,7 et 9,5. Refaire la mesure pour toute nouvelle palette.

Dans `index.html`, avant les styles, pour éviter un flash du mauvais thème :

```html
<script>
  try {
    var t = localStorage.getItem('theme')
    if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    document.documentElement.dataset.theme = t
  } catch (e) {}
</script>
```

## Organisation

```
src/
  data/         projets.ts, profil.ts : tout le contenu modifiable
  components/   Bouton, CarteProjet, Menu, Section
  sections/     Hero, Projets, Competences, Parcours, APropos, Contact
  pages/        EtudeDeCas, Introuvable
  assets/       images importées
public/         cv.pdf, favicon, image de partage
```

## Autres outils, seulement si le besoin existe

| Outil | Besoin | Alternative plus légère |
|---|---|---|
| `react-router` | Une page par étude de cas | Ancres `#projets` sur une seule page |
| `motion` | Animations liées à l'état ou à la mise en page | Transitions CSS |
| `lucide-react` | Plusieurs icônes | Quelques SVG en ligne |
| `@fontsource-variable/*` | Police hébergée avec le site | Police du système |
| Three.js | La 3D est le métier de la personne | Une image ou une courte vidéo |

## Performance et partage

- Images en AVIF ou WebP, avec `width` et `height`. `loading="lazy"` partout sauf pour l'image du hero.
- 2 polices au maximum.
- Animer seulement `transform` et `opacity`, entre 150 et 300 ms.
- Renseigner `lang`, `title`, `meta description`, `og:title`, `og:description`, `og:image`.
- Avec `react-router`, configurer la réécriture vers `index.html` chez l'hébergeur, sinon une étude de cas ouverte directement donne une 404.
- Formulaire : aucun secret dans le code du navigateur. Toujours afficher l'e-mail à côté.
