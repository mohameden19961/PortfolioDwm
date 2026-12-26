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
    title: 'Ramadan 2026',
    event: { en: 'Four weeks of challenges', fr: 'Quatre semaines de défis' },
    detail: {
      en: 'With team Rowad: web, networks, operations research',
      fr: 'Avec l’équipe Rowad : web, réseau, recherche opérationnelle',
    },
  },
  {
    metal: 'silver',
    place: { en: 'Silver', fr: 'Argent' },
    title: 'Sésame ouvre-toi !',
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

type Proof = { label: Text; slug?: string }
type SkillGroup = { name: Text; rows: { skills: Text; proofs: Proof[] }[] }

const same = (s: string): Text => ({ en: s, fr: s })
const mauritanie: Proof = { label: same('Mauritanie Explorer'), slug: 'mauritanie-explorer' }
const pharmacie: Proof = { label: same('Pharmacie'), slug: 'pharmacie' }
const humanity: Proof = { label: same('Humanity 2046'), slug: 'humanity-2046' }
const gravity: Proof = { label: same('Gravity Lab'), slug: 'gravity-lab' }
const litha: Proof = { label: same('Litha Coffee Loader'), slug: 'litha-coffee-loader' }
const internship: Proof = {
  label: { en: 'Internship at the State Digital Agency', fr: 'Stage à l’Agence Numérique de l’État' },
}

export const skills: SkillGroup[] = [
  {
    name: { en: 'Interface', fr: 'Interface' },
    rows: [
      { skills: same('React, TypeScript'), proofs: [mauritanie, humanity] },
      { skills: same('Next.js, Tailwind CSS'), proofs: [humanity] },
      { skills: { en: 'Components for npm', fr: 'Composants pour npm' }, proofs: [litha] },
    ],
  },
  {
    name: { en: 'Server and data', fr: 'Serveur et données' },
    rows: [
      { skills: same('Java, Spring Boot, PostgreSQL, Docker'), proofs: [internship] },
      { skills: same('Python, MySQL'), proofs: [pharmacie] },
      { skills: same('Node.js, Express'), proofs: [{ label: { en: 'Exam monitoring, group project', fr: 'Surveillance d’examens, projet de groupe' } }] },
      { skills: same('PHP, MySQL'), proofs: [{ label: { en: 'Patient records, group project', fr: 'Dossiers patients, projet de groupe' } }] },
    ],
  },
  {
    name: { en: 'Design', fr: 'Design' },
    rows: [
      { skills: { en: 'UX research: personas, user journeys', fr: 'Recherche UX : personas, parcours' }, proofs: [humanity] },
      { skills: { en: 'Figma, visual identity, design system', fr: 'Figma, charte graphique, design system' }, proofs: [mauritanie, humanity] },
      { skills: { en: 'Accessibility (WCAG)', fr: 'Accessibilité (WCAG)' }, proofs: [humanity, gravity] },
    ],
  },
]

export const alsoLearned: Text = {
  en: 'Flutter, Supabase, CI/CD with GitHub Actions, C++, WordPress, networks and security, machine learning, agile project management.',
  fr: 'Flutter, Supabase, CI/CD avec GitHub Actions, C++, WordPress, réseaux et sécurité, machine learning, gestion de projet agile.',
}

type Step = { dates: Text; title: Text; place: Text; points?: Text[]; open?: boolean }

/** Parcours, du plus récent au plus ancien. */
export const steps: Step[] = [
  {
    open: true,
    dates: { en: 'February to July 2027', fr: 'Février à juillet 2027' },
    title: { en: 'Final-year internship', fr: 'Stage de fin d’études' },
    place: { en: 'This place is open: it could be with you', fr: 'La place est libre : pourquoi pas chez vous' },
  },
  {
    dates: { en: 'June 2026, 4 weeks', fr: 'Juin 2026, 4 semaines' },
    title: { en: 'Developer intern', fr: 'Stagiaire développeur' },
    place: { en: 'Agence Numérique de l’État (State Digital Agency), Mauritania', fr: 'Agence Numérique de l’État (AN-ETAT), Mauritanie' },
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
    dates: { en: 'October 2024 to July 2027', fr: 'Octobre 2024 à juillet 2027' },
    title: { en: 'Bachelor’s degree in Web and Multimedia Development', fr: 'Licence Développement Web et Multimédia' },
    place: { en: 'Institut Supérieur du Numérique (SupNum), Nouakchott. Third year in progress', fr: 'Institut Supérieur du Numérique (SupNum), Nouakchott. Troisième année en cours' },
  },
  {
    dates: { en: '2024', fr: '2024' },
    title: { en: 'Baccalaureate, Mathematics (series C)', fr: 'Baccalauréat, série Mathématiques (C)' },
    place: { en: 'Lycée Zemzem', fr: 'Lycée Zemzem' },
  },
]
