# Les 10 heuristiques et les 4 lois, appliquées à un portfolio

Les heuristiques sont celles de Jakob Nielsen (1994, texte relu sur nngroup.com). Les lois suivent les définitions de lawsofux.com. Ce sont des règles générales, pas des mesures : elles servent à trouver des problèmes, et un test avec des utilisateurs confirme.

## Les 10 heuristiques

| # | Heuristique | Dans un portfolio | Test |
|---|---|---|---|
| 1 | Visibilité de l'état du système | Section active marquée dans le menu, bouton « Envoi… » puis « Message envoyé », « E-mail copié » | Après chaque clic, voit-on ce qui s'est passé ? |
| 2 | Correspondance avec le monde réel | « Projets », « CV », « Contact ». Expliquer un sigle à sa première apparition | Une personne des RH comprend-elle chaque titre ? |
| 3 | Contrôle et liberté | Retour depuis une étude de cas à la même position, Échap ferme le menu, aucune vidéo sonore, défilement natif | Peut-on sortir de chaque écran en un geste ? |
| 4 | Cohérence et standards | Un seul style de bouton principal, mêmes cartes partout, icônes accompagnées d'un mot | Deux éléments identiques font-ils la même chose ? |
| 5 | Prévention des erreurs | Bon type de champ, étiquettes visibles, lien externe signalé, poids du PDF indiqué | Peut-on se tromper facilement ? |
| 6 | Reconnaître plutôt que se rappeler | Rôle et technologies visibles sur la carte, menu visible sur ordinateur, projet suivant en bas de page | Doit-on revenir en arrière pour retrouver une information ? |
| 7 | Flexibilité et efficacité | Résumé en haut de l'étude de cas pour les pressés et détail dessous pour les curieux, CV en un clic, lien d'évitement | Le visiteur pressé et le visiteur curieux sont-ils servis tous les deux ? |
| 8 | Esthétique et minimalisme | 3 à 5 projets, une couleur d'accent, une idée par section | Que perd-on si on retire cet élément ? Rien : le retirer |
| 9 | Reconnaître et corriger les erreurs | « Il manque le @ dans l'adresse », texte conservé si l'envoi échoue, 404 avec lien vers les projets | Le message dit-il quoi faire ensuite ? |
| 10 | Aide et documentation | README clair, instructions et compte de démonstration à côté du lien vers la démo | Un inconnu peut-il essayer le projet sans écrire à l'auteur ? |

Gravité : 0 aucun problème, 1 cosmétique, 2 mineur, 3 majeur, 4 bloquant.

## Les 4 lois

### Fitts (1954)
Le temps pour atteindre une cible augmente avec la distance et diminue avec la taille.
- Bouton principal d'au moins 44 px de haut. Le minimum WCAG 2.2 niveau AA est de 24 × 24 px.
- Carte entière cliquable, action principale proche du texte qui la justifie.
- Sur téléphone, menu et contact accessibles au pouce, cibles espacées.

### Hick (1952)
Le temps de décision augmente avec le nombre et la complexité des choix.
- Une action principale par écran, une secondaire au plus.
- 5 entrées de menu au maximum. Pas de filtre pour 5 projets.
- Ne pas simplifier jusqu'à devenir vague : « Voir mes projets » vaut mieux que « Découvrir ».

### Jakob
Les gens passent l'essentiel de leur temps sur d'autres sites et s'attendent à ce que celui-ci fonctionne pareil.
- Conserver les conventions de navigation, de liens et de défilement.
- Une expérience inhabituelle (3D, terminal, jeu) doit garder un accès classique au même contenu.

### Miller (1956)
La mémoire immédiate est limitée, autour de 7 ± 2 éléments selon l'étude d'origine.
- L'utiliser pour regrouper : compétences en familles, étude de cas en étapes titrées.
- Erreur fréquente : en déduire un menu de 7 entrées. Un menu est visible, on n'a pas à le mémoriser.

## Ce que l'on sait du comportement des visiteurs

- Les visiteurs quittent souvent une page en 10 à 20 secondes. Une proposition de valeur claire les retient (NN/g).
- 57 % du temps de consultation se passe au-dessus de la ligne de flottaison (NN/g).
- Au plus 28 % des mots d'une page sont lus lors d'une visite moyenne, plus probablement 20 % (NN/g). Écrire pour être survolé.
- L'attrait visuel se juge dès 50 ms (Lindgaard et al., 2006). L'étude porte sur l'esthétique, pas sur la compétence perçue.
- 204 professionnels du recrutement UX interrogés par NN/g veulent surtout voir comment on arrive au résultat.
- 65 % des recruteurs passent moins de 4 minutes sur un portfolio (UXfolio 2026, un peu plus de 100 répondants, éditeur d'outils de portfolio : ordre de grandeur, pas vérité générale).
