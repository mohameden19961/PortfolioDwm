import type { SceneName } from '../components/Scene'
import type { Lang, Text } from '../i18n'
import type { Tool } from './tools'
import mauVideo from '../assets/videos/mauritanie-explorer.mp4'
import mauPoster from '../assets/videos/mauritanie-explorer.webp'
import graVideo from '../assets/videos/gravity-lab.mp4'
import graPoster from '../assets/videos/gravity-lab.webp'
import mau1 from '../assets/projects/mauritanie-1.webp'
import mau1s from '../assets/projects/mauritanie-1-720.webp'
import mau2 from '../assets/projects/mauritanie-2.webp'
import mau2s from '../assets/projects/mauritanie-2-720.webp'
import mau3 from '../assets/projects/mauritanie-3.webp'
import mau4 from '../assets/projects/mauritanie-4.webp'
import mau4s from '../assets/projects/mauritanie-4-720.webp'
import pha1 from '../assets/projects/pharmacie-1.webp'
import pha1s from '../assets/projects/pharmacie-1-850.webp'
import pha2 from '../assets/projects/pharmacie-2.webp'
import pha2s from '../assets/projects/pharmacie-2-850.webp'
import hum1 from '../assets/projects/humanity-1.webp'
import hum1s from '../assets/projects/humanity-1-720.webp'
import hum2 from '../assets/projects/humanity-2.webp'
import hum2s from '../assets/projects/humanity-2-720.webp'
import hum3 from '../assets/projects/humanity-3.webp'
import gra1 from '../assets/projects/gravity-1.webp'
import gra1s from '../assets/projects/gravity-1-720.webp'
import gra2 from '../assets/projects/gravity-2.webp'
import gra2s from '../assets/projects/gravity-2-720.webp'
import gra3 from '../assets/projects/gravity-3.webp'
import gra3s from '../assets/projects/gravity-3-720.webp'
import lit1 from '../assets/projects/litha-1.webp'
import lit1s from '../assets/projects/litha-1-720.webp'
import lit2 from '../assets/projects/litha-2.webp'
import lit2s from '../assets/projects/litha-2-720.webp'
import cin1 from '../assets/projects/cinescope-1.webp'
import cin1s from '../assets/projects/cinescope-1-720.webp'
import cin2 from '../assets/projects/cinescope-2.webp'
import cin2s from '../assets/projects/cinescope-2-720.webp'
import cin3 from '../assets/projects/cinescope-3.webp'
import cin4 from '../assets/projects/cinescope-4.webp'
import cin4s from '../assets/projects/cinescope-4-720.webp'

export type Shot = { src: string; small?: string; smallWidth?: number; width: number; height: number; alt: Text; phone?: boolean }

/** Vidéo lue dans le site. `lang` : langue parlée, annoncée sur le bouton quand ce n'est pas celle de la page. `published` : date de mise en ligne. */
export type Video = { src: string; poster: string; width: number; height: number; minutes: number; lang: Lang; published: string; about: Text }

export type Project = {
  slug: string
  name: string
  /** Une phrase : ce que le projet permet de faire. */
  pitch: Text
  role: Text
  context: Text
  when: Text
  tools: Tool[]
  links: { site?: string; code?: string; npm?: string }
  shots: Shot[]
  /** Une vidéo prend la place de la première capture en haut de l'étude de cas : la montrer quand même avec les autres. */
  keepCover?: boolean
  /** Montre la charte graphique (`design.ts`) après les captures. */
  guide?: boolean
  /** Le dessin de fond en haut de l'étude de cas. */
  scene: SceneName
  video?: Video
  problem: Text
  work: Text[]
  hard: Text
  result: Text
  limits: Text
  /** Précision honnête sur l'équipe, l'aide reçue ou les commits. */
  note?: Text
}

const wide = (src: string, small: string, alt: Text): Shot => ({ src, small, smallWidth: 720, width: 1440, height: 900, alt })
const app = (src: string, small: string, alt: Text): Shot => ({ src, small, smallWidth: 850, width: 1700, height: 996, alt })
const phone = (src: string, alt: Text): Shot => ({ src, width: 585, height: 1266, alt, phone: true })

/** Les projets, dans l'ordre d'affichage. */
export const projects: Project[] = [
  {
    slug: 'mauritanie-explorer',
    name: 'Mauritanie Explorer',
    pitch: {
      en: 'A guide to Mauritania in 19 pages and three languages, with a layout that turns around for Arabic.',
      fr: 'Un guide de la Mauritanie en 19 pages et trois langues, avec une mise en page qui se retourne pour l’arabe.',
    },
    role: { en: 'Development. The project was done in a pair', fr: 'Développement. Projet réalisé en binôme' },
    context: { en: 'Pair project', fr: 'Projet en binôme' },
    when: { en: 'July to November 2026', fr: 'Juillet à novembre 2026' },
    tools: ['React', 'TypeScript', 'Three.js', 'Leaflet', 'Chart.js', 'Fabric.js', 'GSAP'],
    links: { site: 'https://mauritanie-pjas.vercel.app/', code: 'https://github.com/mohameden19961/mauritanie' },
    video: {
      src: mauVideo, poster: mauPoster, width: 1920, height: 1080, minutes: 6, lang: 'fr', published: '2026-12-26',
      about: { en: 'The Figma prototype, screen by screen. In French, with French subtitles.', fr: 'Le prototype Figma, écran par écran. En français, avec sous-titres.' },
    },
    scene: 'sahara',
    shots: [
      wide(mau1, mau1s, { en: 'Home page: dunes, the title “Welcome to Mauritania” and a globe with the flag.', fr: 'Accueil : des dunes, le titre « Welcome to Mauritania » et un globe aux couleurs du drapeau.' }),
      phone(mau3, { en: 'The same home page on a phone.', fr: 'Le même accueil sur téléphone.' }),
      wide(mau4, mau4s, { en: 'Interactive map: markers for the regions and the places to visit, with the Richat Structure open.', fr: 'Carte interactive : des repères pour les régions et les lieux à visiter, avec la structure de Richat ouverte.' }),
      wide(mau2, mau2s, { en: 'Demographics page: four key figures, the population since 1960 and the urbanisation rate.', fr: 'Page Démographie : quatre chiffres clés, la population depuis 1960 et le taux d’urbanisation.' }),
    ],
    keepCover: true,
    guide: true,
    problem: {
      en: 'Someone who wants to discover Mauritania needs history, maps, figures and places to visit together, in a language they read.',
      fr: 'Une personne qui veut découvrir la Mauritanie a besoin de l’histoire, des cartes, des chiffres et des lieux à visiter au même endroit, dans une langue qu’elle lit.',
    },
    work: [
      { en: '19 pages, from tourism to economy, with a search that covers pages and data.', fr: '19 pages, du tourisme à l’économie, avec une recherche qui couvre les pages et les données.' },
      { en: 'French, English and Arabic: 865 translated texts for each added language.', fr: 'Français, anglais et arabe : 865 textes traduits pour chaque langue ajoutée.' },
      { en: 'Interactive maps of the regions, charts, a 3D globe and an editor for traditional patterns.', fr: 'Cartes interactives des régions, graphiques, globe en 3D et éditeur de motifs traditionnels.' },
      { en: 'A visual identity with a logo, nine colours and measured contrasts, applied to the whole site.', fr: 'Une charte graphique avec un logo, neuf couleurs et des contrastes mesurés, appliquée à tout le site.' },
    ],
    hard: {
      en: 'Arabic reads from right to left, so the menu, the icons and the margins all had to change side. The page changes direction as a whole, and targeted rules fix the few places that still broke, such as the header on a phone.',
      fr: 'L’arabe se lit de droite à gauche : le menu, les icônes et les marges devaient tous changer de côté. La page change de sens d’un seul coup, et des règles ciblées corrigent les endroits qui cassaient encore, comme l’en-tête sur téléphone.',
    },
    result: {
      en: 'The site started in July 2026 as ten static pages, then moved to React and TypeScript. It is online in three languages, with light and dark colours.',
      fr: 'Le site a commencé en juillet 2026 avec dix pages statiques, puis est passé à React et TypeScript. Il est en ligne en trois langues, en clair et en sombre.',
    },
    limits: {
      en: 'All the code loads at once: 547 kB compressed. The next step is to load maps, charts and the 3D globe only on the pages that use them.',
      fr: 'Tout le code se charge d’un coup : 547 Ko compressés. La prochaine étape est de charger les cartes, les graphiques et le globe 3D seulement sur les pages qui les utilisent.',
    },
  },
  {
    slug: 'pharmacie',
    name: 'Pharmacie',
    pitch: {
      en: 'A Windows application to run a pharmacy: sales, stock, prescriptions and reports.',
      fr: 'Une application Windows pour gérer une pharmacie : ventes, stock, ordonnances et rapports.',
    },
    role: { en: 'All of it: design, database and development', fr: 'Tout : conception, base de données et développement' },
    context: { en: 'Software engineering and database project, done alone', fr: 'Projet de génie logiciel et bases de données, fait seul' },
    when: { en: 'December 2026', fr: 'Décembre 2026' },
    tools: ['Python', 'CustomTkinter', 'MySQL'],
    links: {},
    scene: 'pharmacy',
    shots: [
      app(pha1, pha1s, { en: 'Dashboard: eight key figures, the sales curve and the state of the stock.', fr: 'Tableau de bord : huit chiffres clés, la courbe des ventes et l’état du stock.' }),
      app(pha2, pha2s, { en: 'Stock page: batches sorted by expiry date, with filters for low stock and expired batches.', fr: 'Page Stock : les lots triés par date de péremption, avec des filtres pour le stock faible et les lots périmés.' }),
    ],
    problem: {
      en: 'In a pharmacy, a box sold after its expiry date is a danger, and a box that expires on the shelf is lost money. Staff need to see both before they happen.',
      fr: 'Dans une pharmacie, une boîte vendue après sa date de péremption est un danger, et une boîte qui périme sur l’étagère est de l’argent perdu. L’équipe doit voir les deux venir.',
    },
    work: [
      { en: 'A point of sale with barcode search, change calculation and printable receipts.', fr: 'Un point de vente avec recherche par code-barres, calcul de la monnaie et reçus à imprimer.' },
      { en: 'Stock by batch, with alerts for low stock and for batches that expire within 30 days.', fr: 'Un stock par lot, avec des alertes pour le stock faible et les lots qui périment dans les 30 jours.' },
      { en: 'Prescriptions, clients, suppliers and orders, in 12 screens.', fr: 'Ordonnances, clients, fournisseurs et commandes, en 12 écrans.' },
      { en: 'Three roles (administrator, pharmacist, cashier), each with its own screens.', fr: 'Trois rôles (administrateur, pharmacien, caissier), chacun avec ses écrans.' },
    ],
    hard: {
      en: 'The application must always sell the batch that expires first, and never sell the same box twice. It picks the batch by expiry date and locks it in the database during the sale. If the sale is cancelled, the stock comes back.',
      fr: 'L’application doit toujours vendre le lot qui périme en premier, et jamais deux fois la même boîte. Elle choisit le lot par date de péremption et le bloque dans la base pendant la vente. Si la vente est annulée, le stock revient.',
    },
    result: {
      en: 'Two versions released for Windows, on a database of 16 tables. The data in the pictures is sample data.',
      fr: 'Deux versions publiées pour Windows, sur une base de 16 tables. Les données des images sont des données d’exemple.',
    },
    limits: {
      en: 'There are no automated tests yet, and the application runs only on Windows.',
      fr: 'Il n’y a pas encore de tests automatiques, et l’application tourne seulement sous Windows.',
    },
  },
  {
    slug: 'humanity-2046',
    name: 'Humanity 2046',
    pitch: {
      en: 'An online museum of human achievements from 2006 to 2046, half real, half imagined.',
      fr: 'Un musée en ligne des réussites humaines de 2006 à 2046, moitié réelles, moitié imaginées.',
    },
    role: { en: 'Design and development', fr: 'Design et développement' },
    context: { en: 'Nuit de l’Info 2026, team CodePulse', fr: 'Nuit de l’Info 2026, équipe CodePulse' },
    when: { en: '3 and 4 December 2026', fr: '3 et 4 décembre 2026' },
    tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'AI SDK'],
    links: { site: 'https://humanity-2046-beta.vercel.app', code: 'https://github.com/mohameden19961/musee' },
    scene: 'museum',
    shots: [
      wide(hum1, hum1s, { en: 'Home page: “40 years. Countless human achievements.” beside a glowing door.', fr: 'Accueil : « 40 years. Countless human achievements. » à côté d’une porte lumineuse.' }),
      phone(hum3, { en: 'The search page on a phone, with filters and a menu at the bottom.', fr: 'La page de recherche sur téléphone, avec des filtres et un menu en bas.' }),
      wide(hum2, hum2s, { en: 'Timeline from 2006 to 2046; the imagined years have a different colour and a dashed outline.', fr: 'Frise de 2006 à 2046 ; les années imaginées ont une autre couleur et un contour en pointillés.' }),
    ],
    problem: {
      en: 'A visitor in a hurry, often on a phone with a weak connection, must find and understand an achievement quickly. Online museums are often heavy and lose people who do not know what to search for.',
      fr: 'Un visiteur pressé, souvent sur téléphone avec une connexion faible, doit trouver et comprendre vite une réussite. Les musées en ligne sont souvent lourds et perdent ceux qui ne savent pas quoi chercher.',
    },
    work: [
      { en: 'Three visitor profiles and a user journey, written to guide the choices.', fr: 'Trois profils de visiteurs et un parcours utilisateur, écrits pour guider les choix.' },
      { en: '32 objects with search, filters, a timeline and a guided tour, in French and English.', fr: '32 objets avec recherche, filtres, frise et visite guidée, en français et en anglais.' },
      { en: 'A guide that answers questions, and a game where you must spot the false statement.', fr: 'Un guide qui répond aux questions, et un jeu où il faut repérer l’affirmation fausse.' },
      { en: 'Text size and contrast settings, and pages that still open without a connection.', fr: 'Des réglages de taille du texte et de contraste, et des pages qui s’ouvrent même sans connexion.' },
    ],
    hard: {
      en: 'Sixteen objects are real and sixteen are imagined, and nobody should mix them up. Each imagined object has its own colour, a symbol and a written label, so the difference never depends on colour alone.',
      fr: 'Seize objets sont réels et seize sont imaginés, et personne ne doit les confondre. Chaque objet imaginé a sa couleur, un symbole et une étiquette écrite : la différence ne dépend jamais de la couleur seule.',
    },
    result: {
      en: 'Online after one night. The project’s own check on 11 pages at phone size found no sideways scrolling and no button under 44 pixels.',
      fr: 'En ligne après une nuit. Le contrôle fait dans le projet sur 11 pages à la taille d’un téléphone n’a trouvé aucun défilement de côté ni bouton de moins de 44 pixels.',
    },
    limits: {
      en: 'The test with three visitors was written but not run before the deadline.',
      fr: 'Le test avec trois visiteurs a été écrit, mais pas réalisé avant la fin de la nuit.',
    },
    note: {
      en: 'In the code history, most commits carry another account than mine: we worked as a team that night.',
      fr: 'Dans l’historique du code, la plupart des commits portent un autre compte que le mien : nous étions en équipe cette nuit-là.',
    },
  },
  {
    slug: 'gravity-lab',
    name: 'Gravity Lab',
    pitch: {
      en: 'A physics laboratory in the browser: drop, throw and launch objects, and watch real laws at work.',
      fr: 'Un laboratoire de physique dans le navigateur : on lâche, on lance, et les vraies lois s’appliquent.',
    },
    role: { en: 'Idea, direction and choices. The code was written with the help of AI', fr: 'Idée, direction et choix. Le code a été écrit avec l’aide de l’IA' },
    context: { en: 'Personal project', fr: 'Projet personnel' },
    when: { en: 'December 2026', fr: 'Décembre 2026' },
    tools: ['React', 'TypeScript', 'React Three Fiber', 'Rapier', 'Playwright'],
    links: { site: 'https://gravity-lab-swart.vercel.app', code: 'https://github.com/mohameden19961/Award-Worthy-3D-' },
    video: {
      src: graVideo, poster: graPoster, width: 1920, height: 1080, minutes: 6, lang: 'en', published: '2026-12-26',
      about: { en: 'A six-minute tour of the laboratory. In English, with subtitles.', fr: 'La visite du laboratoire en six minutes. En anglais, avec sous-titres en anglais.' },
    },
    scene: 'space',
    shots: [
      wide(gra1, gra1s, { en: 'Home page: a large glass sphere surrounded by smaller ones, with the title “The universe is your playground”.', fr: 'Accueil : une grande sphère de verre entourée de petites, avec le titre « The universe is your playground ».' }),
      wide(gra3, gra3s, { en: 'Orbit laboratory: planets turn around a star, with controls for speed and gravity.', fr: 'Laboratoire des orbites : des planètes tournent autour d’une étoile, avec des réglages de vitesse et de gravité.' }),
      wide(gra2, gra2s, { en: 'Collision laboratory: a copper sphere faces a group of steel balls.', fr: 'Laboratoire des collisions : une sphère de cuivre face à un groupe de billes d’acier.' }),
    ],
    problem: {
      en: 'A formula tells you that a feather and a hammer fall together on the Moon. Seeing it, then changing the mass and trying again, makes it stay.',
      fr: 'Une formule dit qu’une plume et un marteau tombent ensemble sur la Lune. Le voir, puis changer la masse et recommencer, aide à le retenir.',
    },
    work: [
      { en: 'Three laboratories: gravity, collisions and orbits, where each value can be changed.', fr: 'Trois laboratoires : gravité, collisions et orbites, où chaque valeur peut changer.' },
      { en: 'A page that compares nine objects, from the Moon to a galaxy.', fr: 'Une page qui compare neuf objets, de la Lune à une galaxie.' },
      { en: 'Movements computed live by a physics engine, not recorded animations.', fr: 'Des mouvements calculés en direct par un moteur physique, pas des animations enregistrées.' },
    ],
    hard: {
      en: 'A simulation can look right and be wrong. The results were compared with the exact formulas: a 9 metre fall on the Moon takes 3.333 seconds in theory and 3.333 seconds in the laboratory.',
      fr: 'Une simulation peut sembler juste et être fausse. Les résultats ont été comparés aux formules exactes : une chute de 9 mètres sur la Lune dure 3,333 secondes en théorie et 3,333 secondes dans le laboratoire.',
    },
    result: {
      en: '190 automated tests pass, and the project’s automatic accessibility check reports no error on its eight pages.',
      fr: '190 tests automatiques passent, et le contrôle automatique d’accessibilité du projet ne signale aucune erreur sur ses huit pages.',
    },
    limits: {
      en: 'It has not been tested on real phones or in Safari, and the contact form only simulates sending.',
      fr: 'Le site n’a pas été testé sur de vrais téléphones ni dans Safari, et le formulaire de contact simule seulement l’envoi.',
    },
  },
  {
    slug: 'litha-coffee-loader',
    name: 'Litha Coffee Loader',
    pitch: {
      en: 'A loading screen for any website: a coffee machine fills a glass while the page gets ready.',
      fr: 'Un écran d’attente pour tout site web : une machine remplit un verre de café pendant le chargement.',
    },
    role: { en: 'Development', fr: 'Développement' },
    context: { en: 'Nuit de l’Info 2026, challenge by Litha Espresso', fr: 'Nuit de l’Info 2026, défi de Litha Espresso' },
    when: { en: '3 December 2026', fr: '3 décembre 2026' },
    tools: ['TypeScript', 'Web Components', 'React', 'Vue', 'Vitest'],
    links: {
      site: 'https://litha-coffee-loader.vercel.app',
      code: 'https://github.com/mohameden19961/litha-espresso-loader',
      npm: 'https://www.npmjs.com/package/litha-espresso-loader',
    },
    scene: 'coffee',
    shots: [
      wide(lit1, lit1s, { en: 'Home page of the library, with the coffee machine and a full glass.', fr: 'Accueil de la bibliothèque, avec la machine et un verre rempli.' }),
      wide(lit2, lit2s, { en: 'Playground: choose the drink, the progress and the colours, and see the result.', fr: 'Page d’essai : on choisit la boisson, la progression et les couleurs, et on voit le résultat.' }),
    ],
    problem: {
      en: 'Waiting in front of a spinning circle feels long, and it does not say how much time is left.',
      fr: 'Attendre devant un cercle qui tourne semble long, et il ne dit pas combien de temps il reste.',
    },
    work: [
      { en: 'One library that works in plain JavaScript, React and Vue, published on npm.', fr: 'Une seule bibliothèque qui marche en JavaScript simple, React et Vue, publiée sur npm.' },
      { en: 'Five drinks, custom colours and texts, in French and English.', fr: 'Cinq boissons, des couleurs et des textes à personnaliser, en français et en anglais.' },
      { en: 'A real percentage and an estimate of the time left when the application knows its progress.', fr: 'Un vrai pourcentage et une estimation du temps restant quand l’application connaît sa progression.' },
    ],
    hard: {
      en: 'An animated waiting screen must not slow the page it is waiting for. The library has no dependency, weighs about 12 kB compressed, and its animation stops as soon as nothing moves.',
      fr: 'Un écran d’attente animé ne doit pas ralentir la page qu’il attend. La bibliothèque n’a aucune dépendance, pèse environ 12 Ko compressés, et son animation s’arrête dès que plus rien ne bouge.',
    },
    result: {
      en: 'The package can be installed from npm, with a documentation site and 47 automated tests that pass.',
      fr: 'Le paquet s’installe depuis npm, avec un site de documentation et 47 tests automatiques qui passent.',
    },
    limits: {
      en: 'When the application does not know its progress, the glass fills at an estimated speed.',
      fr: 'Quand l’application ne connaît pas sa progression, le verre se remplit à une vitesse estimée.',
    },
    note: {
      en: 'I coded on a friend’s computer that night, so the commits carry my friend’s name.',
      fr: 'Cette nuit-là, j’ai codé sur l’ordinateur d’un ami : les commits portent donc son nom.',
    },
  },
  {
    slug: 'cinescope',
    name: 'CinéScope',
    pitch: {
      en: 'Find the next series to watch: live ratings, genres, search and a list of favourites.',
      fr: 'Trouver la prochaine série à regarder : notes en direct, genres, recherche et favoris.',
    },
    role: { en: 'Idea, design and choices. The code was written with the help of AI', fr: 'Idée, design et choix. Le code a été écrit avec l’aide de l’IA' },
    context: { en: 'Personal project', fr: 'Projet personnel' },
    when: { en: '8 to 10 December 2026', fr: '8 au 10 décembre 2026' },
    tools: ['JavaScript', 'HTML', 'CSS', 'Node.js', 'Express', 'Nodemailer'],
    links: { site: 'https://cinescopeabdy.vercel.app', code: 'https://github.com/mohameden19961/cinescope' },
    scene: 'cinema',
    shots: [
      wide(cin1, cin1s, { en: 'Catalogue: posters with their rating and a heart to save them, below seven genres and a sort menu.', fr: 'Catalogue : des affiches avec leur note et un cœur pour les garder, sous sept genres et un menu de tri.' }),
      phone(cin3, { en: 'The same catalogue on a phone, two posters per row.', fr: 'Le même catalogue sur téléphone, deux affiches par ligne.' }),
      wide(cin2, cin2s, { en: 'Home page: the title “Trouvez votre prochain coup de cœur”, the search box and the best-rated series.', fr: 'Accueil : le titre « Trouvez votre prochain coup de cœur », la recherche et la série la mieux notée.' }),
      wide(cin4, cin4s, { en: 'Details of a series: poster, genres, rating, summary and two lists to save it.', fr: 'Fiche d’une série : affiche, genres, note, résumé et deux listes pour la garder.' }),
    ],
    problem: {
      en: 'You want to start a series tonight, but which one? The ratings, the genre and the summary should be side by side, with a place to keep the titles that look good.',
      fr: 'On veut commencer une série ce soir, mais laquelle ? Les notes, le genre et le résumé doivent être au même endroit, avec une liste pour garder les titres qui donnent envie.',
    },
    work: [
      { en: 'A catalogue that loads 240 titles at once from the TVmaze database, with seven genres, three ways to sort and a button to load more.', fr: 'Un catalogue qui charge 240 titres d’un coup depuis la base TVmaze, avec sept genres, trois tris et un bouton pour en charger plus.' },
      { en: 'A search that updates while you type, and a “Surprise” button that opens a random series.', fr: 'Une recherche qui se met à jour pendant la frappe, et un bouton « Surprise » qui ouvre une série au hasard.' },
      { en: 'Favourites and a “watch later” list, still there after closing the page, with no account to create.', fr: 'Des favoris et une liste « à voir plus tard », gardés après la fermeture de la page, sans compte à créer.' },
      { en: 'Light and dark colours, and a contact form with six types of message.', fr: 'Des couleurs claires et sombres, et un formulaire de contact avec six types de message.' },
    ],
    hard: {
      en: 'A web page cannot send an e-mail without showing its password to everyone. The form talks to a small function on the server, which checks the message, sends it and keeps the password out of the page. Making it work online, and not only on my computer, took several corrections.',
      fr: 'Une page web ne peut pas envoyer d’e-mail sans montrer son mot de passe à tout le monde. Le formulaire parle donc à une petite fonction sur le serveur, qui vérifie le message, l’envoie et garde le mot de passe hors de la page. La faire marcher en ligne, et pas seulement sur mon ordinateur, a demandé plusieurs corrections.',
    },
    result: {
      en: 'Online after three days, written in plain JavaScript without a framework. On a phone, the page fits the screen without sideways scrolling.',
      fr: 'En ligne après trois jours, en JavaScript simple, sans framework. Sur téléphone, la page tient dans l’écran, sans défilement de côté.',
    },
    limits: {
      en: 'TVmaze covers series, not films, and its summaries are in English while the site is in French. The favourites stay on one device.',
      fr: 'TVmaze couvre les séries, pas les films, et ses résumés sont en anglais alors que le site est en français. Les favoris restent sur un seul appareil.',
    },
  },
]

type Early = { name: Text; text: Text; link?: string }

export const earlier: Early[] = [
  {
    name: { en: 'YouTube Downloader', fr: 'YouTube Downloader' },
    text: { en: 'My first public project, March 2026: scripts and a page that explains them.', fr: 'Mon premier projet public, mars 2026 : des scripts et une page qui les explique.' },
    link: 'https://mohameden19961.github.io/youtube-downloader',
  },
  {
    name: { en: 'Exam monitoring', fr: 'Surveillance d’examens' },
    text: { en: 'Group project that flags suspicious behaviour during an exam. Node.js, Express, Prisma, Next.js.', fr: 'Projet de groupe qui signale les comportements suspects pendant un examen. Node.js, Express, Prisma, Next.js.' },
  },
  {
    name: { en: 'Patient records', fr: 'Dossiers patients' },
    text: { en: 'Group project to create, search and update medical files, with two roles. PHP, MySQL.', fr: 'Projet de groupe pour créer, chercher et modifier des dossiers médicaux, avec deux rôles. PHP, MySQL.' },
  },
]
