# Portfolio d'Abdy Mohameden

Site personnel en anglais (`/`) et en français (`/fr`). React, Vite, TypeScript et Tailwind CSS.

## Lancer le site

Il faut Node.js 22 ou plus.

```bash
npm install
```

```bash
npm run dev
```

`npm run build` prépare la version à mettre en ligne dans `dist/`, et `npm run lint` contrôle le code.

## Modifier le contenu

Tous les textes sont dans `src/data/`, en deux langues (`en` et `fr`).

| Fichier | Contenu |
| --- | --- |
| `profile.ts` | Nom, métier, disponibilité, liens, texte « À propos » |
| `projects.ts` | Projets, études de cas, images |
| `design.ts` | Planches de la charte graphique (section Design) |
| `journey.ts` | Place dans le classement GitHub, prix, compétences, certifications, étapes du parcours (année et mois de la grande horloge) |
| `ui.ts` | Menu, boutons, titres des sections |

Les couleurs sont au début de `src/index.css`.

## Modifier le CV

Les deux CV sont en LaTeX dans `cv/`. Après une modification, cette commande les compile et les copie dans le site :

```bash
./cv/build.sh
```

Elle demande une installation de LaTeX avec `latexmk`. Sans LaTeX, on peut aussi envoyer `style.tex` et `cv-fr.tex` sur Overleaf. Le téléphone et l'adresse du site se remplissent dans `cv/style.tex`.

## Mettre en ligne

Le site est sur https://abdy-mohameden.vercel.app. Le projet Vercel est relié à ce dépôt : chaque envoi (`git push`) sur la branche principale met le site à jour. `vercel.json` permet d'ouvrir directement une étude de cas.
