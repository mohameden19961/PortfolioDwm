# Portfolio d'Abdy Mohameden

**https://abdy-mohameden.vercel.app**

Abdy Mohameden, développeur full stack et designer UX/UI, étudiant en Développement web et multimédia (DWM) à SupNum, Nouakchott.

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
| `profile.ts` | Nom, métier, disponibilité, liens, texte « À propos », titre et description pour Google (`search`) |
| `projects.ts` | Projets, études de cas, images, vidéos |
| `certificates.ts` | Certificats, liens de vérification, images |
| `design.ts` | Planches de la charte graphique (étude de cas de Mauritanie Explorer) |
| `journey.ts` | Prix, compétences, étapes du parcours (année et mois de la grande horloge) |
| `ui.ts` | Menu, boutons, titres des sections |
| `search.ts` | Recherche : ce qu'elle trouve et les mots proches (« stage », « internship »). Un nouveau projet, prix ou étape y entre tout seul |

Les couleurs sont au début de `src/index.css`.

### Ajouter une vidéo

Le fichier va dans `src/assets/videos/` avec une image d'attente, puis on remplit `video` du projet dans `projects.ts`. GitHub refuse les fichiers de plus de 100 Mo : cette commande réduit la vidéo et la rend lisible sur les téléphones.

```bash
ffmpeg -i original.mp4 -c:v libx264 -preset slow -crf 30 -maxrate 1800k -bufsize 3600k -refs 4 -level:v 4.0 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart src/assets/videos/mon-projet.mp4
```

### Image de partage

Quand on partage une page (WhatsApp, LinkedIn, Facebook, X), son image vient de `public/partage/`. L'accueil a une image par langue, chaque projet a la sienne. Cette commande redessine celles des projets, avec Playwright :

```bash
node partage/build.mjs
```

Celle de l'accueil est l'affiche en 3D, recomposée en largeur avec Blender (`pip install bpy==5.3.1 fonttools brotli`, quelques minutes) :

```bash
python partage/accueil.py
```

Un nouveau projet s'ajoute dans `partage/build.mjs`. Les réseaux gardent une image tant que son adresse ne change pas : après un nouveau dessin, augmenter `VERSION` dans ces deux fichiers, `SHARE_VERSION` dans `src/head.ts` et l'adresse dans `vercel.json`.

### Affiche

L'affiche personnelle en 3D, son projet Blender et ses explications sont dans [`affiche/`](affiche/README.md).

### Pingouin de Linux

Le pingouin qui montre les compétences est modelé et calculé par `affiche/source/linux.py`, en quelques minutes. Il est livré en trois couches (`src/assets/linux/`), que `src/components/Tux.tsx` superpose et fait bouger. Ce qu'il dit est dans `src/data/journey.ts`.

```bash
pip install bpy==5.3.1 pillow
python affiche/source/linux.py
```

D'après Tux, dessiné par Larry Ewing (lewing@isc.tamu.edu) avec The GIMP.

## Modifier le CV

Les deux CV sont en LaTeX dans `cv/`. Après une modification, cette commande les compile et les copie dans le site :

```bash
./cv/build.sh
```

Elle demande une installation de LaTeX avec `latexmk`. Sans LaTeX, on peut aussi envoyer `style.tex` et `cv-fr.tex` sur Overleaf. Le téléphone et l'adresse du site se remplissent dans `cv/style.tex`.

## Mettre en ligne

Le site est sur https://abdy-mohameden.vercel.app. Le projet Vercel est relié à ce dépôt : chaque envoi (`git push`) sur la branche principale met le site à jour. 

Pendant la construction, `prerender.mjs` écrit chaque page en HTML complet, avec son titre, sa description, `sitemap.xml` et `robots.txt`, pour que Google puisse tout lire (`src/head.ts` et `src/entry-server.tsx`). Le fichier `public/258018d8a0b61adb15a0d3a842f3acd3.txt` est la clé IndexNow, qui permet de prévenir Bing après un changement : il doit rester public.
