---
name: portfolio-ux
description: Concevoir, construire et auditer un portfolio personnel (React + Vite + Tailwind CSS v4) en appliquant l'UX research, les 10 heuristiques de Nielsen et les lois de Fitts, Hick, Jakob et Miller. À utiliser dès qu'il est question de portfolio, site personnel, CV en ligne, page « à propos », étude de cas, présentation de projets ou section hero, même si le mot « UX » n'est pas prononcé, et pour toute modification ou relecture d'une page de ce site.
---

# Portfolio UX

Un portfolio est un produit. Ses utilisateurs sont pressés, comparent plusieurs candidats et cherchent une preuve. Le travail consiste à leur donner la bonne réponse vite, pas à montrer tous les effets que l'on sait coder.

En cas de conflit entre deux choix, trancher dans cet ordre : **clarté, preuve, accessibilité et vitesse, personnalité, effets**.

## 1. Cadrer avant de dessiner

Remplir `references/brief.md` avec la personne. Ne jamais inventer un projet, un chiffre, un client, un diplôme ou un témoignage : un recruteur vérifie, et une seule fausse preuve annule les vraies. Si une information manque, la demander ou laisser un marqueur `À COMPLÉTER` visible.

Choisir **un** visiteur principal (recruteur, responsable technique ou client) et **une** action principale (voir les projets, télécharger le CV ou écrire). Tout le reste devient secondaire.

## 2. Structurer

Ordre par défaut, à changer seulement avec une raison liée au visiteur principal :

1. **Hero** : nom, métier, ce que la personne apporte, disponibilité, une action principale et une secondaire.
2. **Projets** : 3 à 5, le meilleur en premier.
3. **Compétences** : regroupées en 3 ou 4 familles, chacune reliée à un projet qui la prouve.
4. **Parcours** : formation et expériences, du plus récent au plus ancien.
5. **À propos** : court, humain, avec une photo si la personne le souhaite.
6. **Contact** : e-mail visible et copiable, CV, GitHub, LinkedIn.

Une seule page suffit, plus une page par étude de cas. Menu de 5 entrées au maximum, avec des mots ordinaires (« Projets », pas « Mon univers »).

## 3. Écrire le contenu avant le style

**Hero**, à comprendre en 10 secondes : `[Nom], [métier]. Je [verbe] [quoi] pour [qui].` Éviter « passionné », « ninja », « bienvenue sur mon portfolio ».

**Carte projet** : titre qui dit le résultat, une phrase sur le problème, le rôle exact, 3 ou 4 technologies, lien vers la démo et vers le code.

**Étude de cas** (pour les 2 ou 3 meilleurs projets) :
1. Résumé : résultat, rôle, durée, équipe, outils.
2. Problème et utilisateurs concernés.
3. Recherche et contraintes.
4. Options envisagées, choix retenu et raison.
5. La partie difficile.
6. Résultat, chiffré si le chiffre est réel, sinon décrit honnêtement.
7. Ce que je ferais autrement.

Indiquer « projet de cours », « projet personnel », « stage » ou « client », et ce que la personne a fait elle-même dans un travail d'équipe.

## 4. Concevoir l'interface

Lire `references/heuristiques-et-lois.md` : chaque règle y a un test concret. Les points qui changent le plus le résultat :

- **Jakob** : logo à gauche qui ramène en haut, menu en haut, liens reconnaissables. L'originalité va dans le style, pas dans la navigation.
- **Hick** : une seule action principale par écran.
- **Fitts** : boutons d'au moins 44 px de haut, espacés, et carte projet cliquable en entier.
- **Miller** : regrouper par blocs. Ce n'est pas une règle « 7 éléments maximum ».
- **Un seul moment mémorable** : une idée visuelle liée à la personne, et le reste calme. Lire `references/recherche-portfolios.md` pour choisir parmi des idées déjà éprouvées sans copier un site.

Éviter ce qui rend un portfolio interchangeable : dégradé violet, barres de compétences en pourcentage, machine à écrire, mur d'icônes, compteur de cafés.

## 5. Construire

Lire `references/stack.md` avant d'installer quoi que ce soit : la recette a été compilée et testée. Règles de base :

- contenu dans `src/data/`, séparé des composants, pour que la personne puisse le modifier seule ;
- HTML sémantique, une seule balise `h1`, `lang` correct ;
- mobile d'abord, puis tablette et ordinateur ;
- chaque dépendance doit servir le visiteur, sinon ne pas l'ajouter.

## 6. Vérifier avant d'annoncer que c'est fini

Lancer le site, le regarder à 360, 768 et 1440 px, en clair et en sombre, puis contrôler :

- [ ] Nom, métier et action principale visibles sans défiler à 360 × 640
- [ ] Tout est utilisable au clavier, avec un focus visible
- [ ] Contraste : 4,5:1 pour le texte, 3:1 pour le grand texte et les contours utiles
- [ ] Aucun défilement horizontal, aucun lien mort, aucune erreur dans la console
- [ ] `prefers-reduced-motion` respecté, contenu lisible sans attendre une animation
- [ ] LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1
- [ ] Page 404 utile, titre, description et image de partage renseignés
- [ ] Aucun texte factice et aucune affirmation non confirmée par la personne

Noter ensuite chaque heuristique de 0 (aucun problème) à 4 (bloquant) et corriger tout ce qui vaut 3 ou 4.

## 7. Tester avec de vraies personnes

Proposer un test avec 5 personnes proches du visiteur principal, une par une, en les laissant penser à voix haute :

1. Montrer l'accueil 10 secondes, le cacher : « Que fait cette personne ? »
2. « Trouve son meilleur projet et dis-moi ce qu'elle a fait elle-même. »
3. « Contacte-la. »

Corriger ce qui bloque au moins deux personnes, puis refaire un tour. Ne jamais présenter un test non réalisé comme réalisé.
