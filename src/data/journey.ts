import type { Text } from '../i18n'

type Award = { metal: 'gold' | 'silver' | 'bronze'; place: Text; title: string; event: Text; detail: Text }

/** Prix, du plus fort au moins fort. */
export const awards: Award[] = [
  {
    metal: 'gold',
    place: { en: 'Gold', fr: 'Or' },
    title: 'Devenez le CTO de Votre Santé Posturale',
    event: { en: 'Nuit de l’Info, December 2025', fr: 'Nuit de l’Info, décembre 2025' },
    detail: { en: 'With team CodePulse', fr: 'Avec l’équipe CodePulse' },
  },
  {
    metal: 'gold',
    place: { en: '1st place', fr: '1re place' },
    title: 'Défis du Ramadan 2026',
    event: { en: 'SupNum, four weeks of challenges', fr: 'SupNum, quatre semaines de défis' },
    detail: {
      en: 'With team Rowad: web, networks, operations research',
      fr: 'Avec l’équipe Rowad : web, réseau, recherche opérationnelle',
    },
  },
  {
    metal: 'silver',
    place: { en: 'Silver', fr: 'Argent' },
    title: 'Sésame ouvre-toi\u00a0!',
    event: { en: 'Nuit de l’Info, December 2025', fr: 'Nuit de l’Info, décembre 2025' },
    detail: { en: 'With team CodePulse, out of 97 teams', fr: 'Avec l’équipe CodePulse, sur 97 équipes' },
  },
  {
    metal: 'bronze',
    place: { en: 'Bronze', fr: 'Bronze' },
    title: 'Des designs pro dans votre appli, sans designer',
    event: { en: 'Nuit de l’Info, December 2026', fr: 'Nuit de l’Info, décembre 2026' },
    detail: { en: 'With team CodePulse, out of 52 teams', fr: 'Avec l’équipe CodePulse, sur 52 équipes' },
  },
]

/** `anchor` : l'endroit exact de l'étude de cas qui prouve la compétence. */
type Proof = { label: Text; slug?: string; anchor?: string }
/** `icon` : le nom du dessin dans `src/assets/skills.svg`. */
export type Skill = { name: Text; icon: string }
type SkillGroup = { name: Text; rows: { skills: Skill[]; proofs: Proof[] }[] }

const same = (s: string): Text => ({ en: s, fr: s })
const tool = (name: string, icon = name.toLowerCase()): Skill => ({ name: same(name), icon })
/** Les noms à la suite, séparés par des virgules : pour la recherche et les adresses. */
export const skillNames = (list: Skill[]): Text => ({ en: list.map((s) => s.name.en).join(', '), fr: list.map((s) => s.name.fr).join(', ') })

const mauritanie: Proof = { label: same('Mauritanie Explorer'), slug: 'mauritanie-explorer' }
const pharmacie: Proof = { label: same('Pharmacie'), slug: 'pharmacie' }
const humanity: Proof = { label: same('Humanity 2046'), slug: 'humanity-2046' }
const gravity: Proof = { label: same('Gravity Lab'), slug: 'gravity-lab' }
const litha: Proof = { label: same('Litha Coffee Loader'), slug: 'litha-coffee-loader' }
const cinescope: Proof = { label: same('CinéScope'), slug: 'cinescope' }
const internship: Proof = {
  label: { en: 'Internship at the State Digital Agency', fr: 'Stage à l’Agence Numérique de l’État' },
}

export const skills: SkillGroup[] = [
  {
    name: { en: 'Interface', fr: 'Interface' },
    rows: [
      { skills: [tool('HTML', 'html5'), tool('CSS', 'css3'), tool('JavaScript')], proofs: [cinescope, litha] },
      { skills: [tool('React'), tool('TypeScript')], proofs: [mauritanie, humanity] },
      { skills: [tool('Next.js', 'nextjs'), tool('Tailwind CSS', 'tailwindcss')], proofs: [humanity] },
      { skills: [{ name: { en: 'Components for npm', fr: 'Composants pour npm' }, icon: 'npm' }], proofs: [litha] },
    ],
  },
  {
    name: { en: 'Server and data', fr: 'Serveur et données' },
    rows: [
      { skills: [tool('Java'), tool('Spring Boot', 'spring'), tool('Docker'), tool('PostgreSQL')], proofs: [internship] },
      { skills: [tool('Python'), tool('MySQL')], proofs: [pharmacie] },
      { skills: [tool('Node.js', 'nodejs'), tool('Express')], proofs: [cinescope, { label: { en: 'Exam monitoring, group project', fr: 'Surveillance d’examens, projet de groupe' } }] },
      { skills: [tool('PHP')], proofs: [{ label: { en: 'Patient records with MySQL, group project', fr: 'Dossiers patients avec MySQL, en groupe' } }] },
    ],
  },
  {
    name: { en: 'Design', fr: 'Design' },
    rows: [
      { skills: [{ name: { en: 'UX research: personas, user journeys', fr: 'Recherche UX : personas, parcours' }, icon: 'parcours' }], proofs: [humanity] },
      {
        skills: [tool('Figma'), { name: { en: 'Visual identity', fr: 'Charte graphique' }, icon: 'palette' }, tool('Design system', 'composants')],
        proofs: [{ ...mauritanie, anchor: '#design' }, humanity],
      },
      { skills: [{ name: { en: 'Accessibility (WCAG)', fr: 'Accessibilité (WCAG)' }, icon: 'accessibilite' }], proofs: [humanity, gravity] },
    ],
  },
]

export const alsoLearned: Skill[] = [
  tool('Flutter'),
  tool('Supabase'),
  tool('Git'),
  tool('Postman'),
  tool('C++', 'cplusplus'),
  tool('PrestaShop'),
  { name: { en: 'CI/CD with GitHub Actions', fr: 'CI/CD avec GitHub Actions' }, icon: 'githubactions' },
  { name: { en: 'Networks and security', fr: 'Réseaux et sécurité' }, icon: 'securite' },
  tool('Machine learning', 'apprentissage'),
  { name: { en: 'Agile project management', fr: 'Gestion de projet agile' }, icon: 'agile' },
  { name: { en: 'Web services (SOA)', fr: 'Services web (SOA)' }, icon: 'services' },
  { name: { en: 'SEO', fr: 'Référencement (SEO)' }, icon: 'referencement' },
  tool('MongoDB'),
]

/** Ce que dit le pingouin de Linux quand on appuie dessus. Le script d'installation de YouTube Downloader est écrit en Bash et se sert d'APT. */
export const linux = {
  title: { en: 'What I use on Linux', fr: 'Ce que j’utilise sous Linux' },
  items: [
    { name: 'Terminal', icon: 'terminal', text: { en: 'the command line', fr: 'la ligne de commande' } },
    { name: 'Bash', icon: 'bash', text: { en: 'to write scripts', fr: 'pour écrire des scripts' } },
    { name: 'APT', icon: 'paquet', text: { en: 'to install software', fr: 'pour installer les logiciels' } },
  ],
  proof: { name: 'YouTube Downloader', text: { en: 'Seen in:', fr: 'À voir dans :' } },
}

export type Step = {
  /** Année et mois (1 à 12) : fait avancer la grande horloge. */
  at: [year: number, month: number]
  /** Ce qui s'affiche sous l'année quand l'horloge s'arrête ici. */
  when: Text
  dates: Text
  title: Text
  place: Text
  points?: Text[]
  /** Autres mots qui trouvent cette étape dans la recherche. */
  words?: string
  projects?: { name: string; slug: string }[]
  /** Site officiel du lieu, ouvert dans un nouvel onglet. */
  site?: { name: string; url: string }
  open?: boolean
}

/** Parcours, du plus ancien au plus récent : l'horloge avance vers le stage à venir. */
export const steps: Step[] = [
  {
    at: [2021, 9],
    when: same('Lycée'),
    dates: { en: '2021 to 2024', fr: '2021 à 2024' },
    title: { en: 'Secondary school, mathematics', fr: 'Lycée, série mathématiques' },
    place: { en: 'Lycée Zemzem, Mauritania', fr: 'Lycée Zemzem, Mauritanie' },
  },
  {
    at: [2024, 7],
    when: { en: 'Baccalaureate', fr: 'Baccalauréat' },
    dates: same('2024'),
    title: { en: 'Baccalaureate, Mathematics (series C)', fr: 'Baccalauréat, série mathématiques (C)' },
    place: { en: 'Lycée Zemzem, Mauritania', fr: 'Lycée Zemzem, Mauritanie' },
  },
  {
    at: [2024, 10],
    when: { en: 'October', fr: 'octobre' },
    dates: { en: 'October 2024 to July 2027', fr: 'Octobre 2024 à juillet 2027' },
    title: { en: 'Bachelor’s degree in Web and Multimedia Development', fr: 'Licence Développement web et multimédia' },
    words: 'dwm supnum university université école school diploma diplôme',
    place: { en: 'Institut Supérieur du Numérique (SupNum), Nouakchott', fr: 'Institut Supérieur du Numérique (SupNum), Nouakchott' },
    points: [{ en: 'I am now in the third and last year.', fr: 'Je suis maintenant en troisième et dernière année.' }],
  },
  {
    at: [2025, 12],
    when: { en: 'December', fr: 'décembre' },
    dates: { en: 'December 2025', fr: 'Décembre 2025' },
    title: { en: 'Two medals in one night', fr: 'Deux médailles en une nuit' },
    place: { en: 'Nuit de l’Info, team CodePulse', fr: 'Nuit de l’Info, équipe CodePulse' },
    points: [{ en: 'Gold in one challenge and silver in another.', fr: 'L’or dans un défi et l’argent dans un autre.' }],
  },
  {
    at: [2026, 3],
    when: same('Ramadan'),
    dates: { en: 'Ramadan 2026, four weeks', fr: 'Ramadan 2026, quatre semaines' },
    title: { en: 'First place in the Ramadan challenges', fr: 'Première place aux défis du Ramadan' },
    place: { en: 'SupNum, team Rowad', fr: 'SupNum, équipe Rowad' },
    points: [{ en: 'Web, networks, operations research and web solutions.', fr: 'Web, réseau, recherche opérationnelle et solutions web.' }],
  },
  {
    at: [2026, 6],
    when: { en: 'June', fr: 'juin' },
    dates: { en: 'June to August 2026, 2 months', fr: 'Juin à août 2026, 2 mois' },
    title: { en: 'Developer intern', fr: 'Stagiaire développeur' },
    words: 'stage internship job emploi',
    place: { en: 'Agence Numérique de l’État (State Digital Agency), Mauritania', fr: 'Agence Numérique de l’État (AN-ETAT), Mauritanie' },
    site: { name: 'anetat.mr', url: 'https://www.anetat.mr/' },
    points: [
      {
        en: 'In a team of four students, we built a register of the applications used by the administration: multi-criteria search, a map of their dependencies and dashboards.',
        fr: 'À quatre étudiants, nous avons construit un référentiel des applications de l’administration : recherche multicritère, carte des dépendances et tableaux de bord.',
      },
      {
        en: 'I took part in the design, the interface in React, the server in Spring Boot with PostgreSQL, and the coordination of the team.',
        fr: 'J’ai participé à la conception, à l’interface en React, au serveur en Spring Boot avec PostgreSQL et à la coordination de l’équipe.',
      },
    ],
  },
  {
    at: [2026, 12],
    when: { en: 'December', fr: 'décembre' },
    dates: { en: 'December 2026', fr: 'Décembre 2026' },
    title: { en: 'One night, two projects online', fr: 'Une nuit, deux projets en ligne' },
    place: { en: 'Nuit de l’Info, team CodePulse', fr: 'Nuit de l’Info, équipe CodePulse' },
    points: [{ en: 'And a bronze medal in a design challenge.', fr: 'Et une médaille de bronze dans un défi de design.' }],
    projects: [
      { name: 'Humanity 2046', slug: 'humanity-2046' },
      { name: 'Litha Coffee Loader', slug: 'litha-coffee-loader' },
    ],
  },
  {
    at: [2027, 2],
    when: { en: 'February to July', fr: 'février à juillet' },
    dates: { en: 'February to July 2027', fr: 'Février à juillet 2027' },
    title: { en: 'Final-year internship', fr: 'Stage de fin d’études' },
    place: { en: 'This place is open: it could be with you.', fr: 'La place est libre : pourquoi pas chez vous ?' },
    open: true,
  },
]
