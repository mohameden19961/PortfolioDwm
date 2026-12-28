# Affiche personnelle d'Abdy Mohameden

**L'idée : la personne derrière le code.** Une pièce dont les murs sont faits de quatre vrais projets. Ses lignes mènent au visage, et le nom, en lettres 3D, sert de premier plan.

| Fichier | Contenu |
|---|---|
| `abdy_personal_poster.blend` | Le projet Blender, modifiable. Il contient deux scènes : `Affiche 4x5` et `Affiche carrée`. |
| `abdy_personal_poster_4x5.png` | L'affiche principale, 2160 × 2700 px |
| `abdy_personal_poster_square.png` | La version carrée, 2160 × 2160 px |
| `abdy_poster_preview.jpg` | Un aperçu léger |
| `source/affiche.py` | Le script qui construit les scènes et calcule les images. `partage/accueil.py` s'en sert pour l'image de partage du site. |
| `source/portrait.webp` | Le portrait détouré |

## Technique

- Blender 5.3.1, moteur Cycles, 128 échantillons au maximum, bruit retiré avec OpenImageDenoise. Cycles a été choisi pour les ombres douces, les reflets et la lumière bleue renvoyée sur les murs. EEVEE demande une carte graphique.
- Couleurs du site : bleu `#0b54e8`, bleu nuit `#0a1b38`, blanc. Le rendu est en `Standard`, pour garder ce bleu et les vraies couleurs des captures.
- Police du site : Schibsted Grotesk (licence OFL). Les textes sont de vrais objets texte de Blender, avec la police incluse dans le fichier.
- La caméra est de niveau et l'image est décalée vers le bas : les verticales des murs restent droites.
- Chaque scène est rangée en cinq collections : Décor, Projets, Portrait, Nom, Lumières et caméra.

## Refaire les images

Dans Blender 5.3 : ouvrir le `.blend`, choisir la scène en haut à droite, puis Rendu > Rendre l'image.

Avec Python 3.13, depuis la racine du dépôt :

```bash
npm install
pip install bpy==5.3.1 fonttools brotli
python affiche/source/affiche.py
python affiche/source/affiche.py rendu 4x5
python affiche/source/affiche.py rendu carre
```

La première commande `python` refait le `.blend`, et remplace donc les changements faits à la main dans Blender. `essai` à la place de `rendu` donne une petite image rapide.

## Images utilisées

- **Captures** : `mauritanie-1`, `litha-1`, `gravity-1` et `pharmacie-1`, dans `src/assets/projects/`. Ce sont les vraies captures du site, recadrées sans déformation. CinéScope n'y est pas, car sa capture montre des affiches de films.
- **Portrait** : celui de la section « À propos » du site, fait avec une IA à partir de la photo d'Abdy (460 px). Seul le contour a été nettoyé. Pour utiliser une photo originale en grand, remplacer `source/portrait.webp` par une photo détourée sur fond transparent, puis relancer les commandes. Si le visage n'est pas au même endroit dans l'image, ajuster `.4887` dans `portrait()`.
- **Faits affichés** : les quatre podiums viennent de `src/data/journey.ts` : or et argent à la Nuit de l'Info 2025, première place aux Défis du Ramadan 2026, bronze à la Nuit de l'Info 2026.
