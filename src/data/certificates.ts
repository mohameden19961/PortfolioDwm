import type { Text } from '../i18n'
import hpIa from '../assets/certificates/hp-ia.webp'
import hpIaS from '../assets/certificates/hp-ia-720.webp'
import hpSites from '../assets/certificates/hp-sites.webp'
import hpSitesS from '../assets/certificates/hp-sites-720.webp'
import pix from '../assets/certificates/pix.webp'
import pixS from '../assets/certificates/pix-720.webp'
import semrush from '../assets/certificates/semrush.webp'
import semrushS from '../assets/certificates/semrush-720.webp'

/** Toutes les images ont la même forme, celle d'une feuille A4 couchée. */
export const SHEET = { width: 1600, height: 1131, smallWidth: 720 }

export type Certificate = {
  slug: string
  title: Text
  issuer: Text
  date: Text
  /** Ce que le document atteste, avec ses propres mots. */
  about: Text
  /** Langue du document. */
  lang: 'en' | 'fr'
  src: string
  small: string
  /** Page de l'organisme qui permet de contrôler le document. */
  check?: { name: string; url: string }
  /** Ce qu'il faut savoir pour lire l'image : un nom écrit autrement, une ligne couverte. */
  note?: Text
}

const same = (s: string): Text => ({ en: s, fr: s })
const numero: Text = { en: 'The document carries my student number instead of my name.', fr: 'Le document porte mon numéro d’étudiant à la place de mon nom.' }
const octobre: Text = { en: '12 October 2025', fr: '12 octobre 2025' }

/** Le premier est devant, les autres sont rangés derrière lui. */
export const certificates: Certificate[] = [
  {
    slug: 'semrush',
    title: same('Content Marketing Essentials for SEO and AI Search'),
    issuer: same('Semrush Academy'),
    date: { en: 'June 2026, valid until 29 June 2027', fr: 'Juin 2026, valable jusqu’au 29 juin 2027' },
    about: { en: 'Course and exam on content that search engines and AI assistants can find.', fr: 'Cours et examen sur les contenus que les moteurs de recherche et les assistants IA savent trouver.' },
    lang: 'en', src: semrush, small: semrushS,
    check: { name: 'semrush.com', url: 'https://static.semrush.com/academy/certificates/5a80dbfac4/abdy-mohameden_25.pdf' },
  },
  {
    slug: 'hp-sites',
    title: { en: 'Effective websites', fr: 'Sites Web efficaces' },
    issuer: same('HP LIFE, HP Foundation'),
    date: octobre,
    about: { en: 'Online course: designing a business website, understanding its visitors and reading its figures.', fr: 'Cours en ligne : concevoir un site d’entreprise, comprendre ses visiteurs et lire ses mesures.' },
    lang: 'fr', src: hpSites, small: hpSitesS,
    check: { name: 'life-global.org', url: 'https://www.life-global.org/certificate/7c01b4cf-2e08-46e9-b797-ad91101a8160' },
    note: numero,
  },
  {
    slug: 'hp-ia',
    title: { en: 'AI for beginners', fr: 'L’IA pour les débutants' },
    issuer: same('HP LIFE, HP Foundation'),
    date: octobre,
    about: { en: 'Online course: key ideas of AI, the role of data, uses in companies and ethics.', fr: 'Cours en ligne : idées clés de l’IA, rôle des données, usages en entreprise et éthique.' },
    lang: 'fr', src: hpIa, small: hpIaS,
    check: { name: 'life-global.org', url: 'https://www.life-global.org/certificate/0f0c26fc-9e2f-4060-a993-dfff53344ab4' },
    note: numero,
  },
  {
    slug: 'pix',
    title: { en: 'Pix, digital skills', fr: 'Pix, compétences numériques' },
    issuer: { en: 'Pix, exam taken in my first year at SupNum', fr: 'Pix, examen passé en première année à SupNum' },
    date: { en: '2 July 2025', fr: '2 juillet 2025' },
    about: { en: 'Exam on sixteen digital skills, from data to security.', fr: 'Examen sur seize compétences numériques, des données à la sécurité.' },
    lang: 'fr', src: pix, small: pixS,
    note: { en: 'My date of birth and the verification code are covered. I give the code on request.', fr: 'Ma date de naissance et le code de vérification sont couverts. Je donne le code sur demande.' },
  },
]
