import type { Text } from '../i18n'

/** Qui je suis, mes liens et les textes des grandes sections. */
export const profile = {
  name: 'Abdy Mohameden',
  email: 'abdymohameden439@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abdy-mohameden-06953a329/',
  github: 'https://github.com/mohameden19961',
  /** Classement public qui prouve la première place : la vérifier de temps en temps (accueil, recherche et CV la citent). */
  ranking: 'https://committers.top/mauritania_public',
  cv: { en: '/cv/abdy-mohameden-cv-en.pdf', fr: '/cv/abdy-mohameden-cv-fr.pdf' },
  role: {
    en: 'Full-stack developer and UX/UI designer',
    fr: 'Développeur full stack et designer UX/UI',
  },
  /** En bas de chaque page, après le nom : le métier et la ville. */
  signature: {
    en: 'full-stack developer and UX/UI designer in Nouakchott, Mauritania.',
    fr: 'développeur full stack et designer UX/UI à Nouakchott, en Mauritanie.',
  },
  /** Ce que Google affiche pour la page d'accueil : environ 60 signes pour le titre, 160 pour la description. */
  search: {
    title: {
      en: 'Abdy Mohameden, full-stack developer, UX/UI | SupNum DWM',
      fr: 'Abdy Mohameden, développeur full stack, UX/UI | SupNum DWM',
    },
    description: {
      en: 'Portfolio of Abdy Mohameden, web and multimedia development (DWM) student at SupNum, Nouakchott. Looking for a final-year internship, February to July 2027.',
      fr: 'Portfolio d’Abdy Mohameden, étudiant en développement web et multimédia (DWM) à SupNum, Nouakchott. Cherche un stage de fin d’études, février à juillet 2027.',
    },
  },
  intro: {
    en: 'I design the screens, then build them and the server behind them. I am in the third year of a web and multimedia degree (DWM) at SupNum, in Mauritania.',
    fr: 'Je dessine les écrans, puis je les construis, avec le serveur derrière. Je suis en 3e année de Développement web et multimédia (DWM) à SupNum, en Mauritanie.',
  },
  availability: {
    en: 'Looking for a final-year internship, February to July 2027',
    fr: 'Je cherche un stage de fin d’études, de février à juillet 2027',
  },
  groundNote: {
    en: 'The ground is the Richat Structure, the “Eye of the Sahara”, in Mauritania. Choose a name or drag to take over.',
    fr: 'Le sol est la structure de Richat, « l’Œil du Sahara », en Mauritanie. Choisissez un nom ou faites glisser pour prendre la main.',
  },
  about: [
    {
      en: 'I came to code from mathematics. After a baccalaureate in series C, I joined SupNum, the Institut Supérieur du Numérique, in October 2024 to study web and multimedia development.',
      fr: 'Je suis venu au code par les mathématiques. Après un bac série C, je suis entré à SupNum, l’Institut Supérieur du Numérique, en octobre 2024 pour étudier le développement web et multimédia.',
    },
    {
      en: 'I often build in a team and against the clock: with CodePulse and Rowad, I have reached four podiums since December 2025.',
      fr: 'Je construis souvent en équipe et contre la montre : avec CodePulse et Rowad, je suis monté sur quatre podiums depuis décembre 2025.',
    },
    {
      en: 'I speak Arabic, my first language, and I work in French and English.',
      fr: 'Je parle arabe, ma langue maternelle, et je travaille en français et en anglais.',
    },
  ] satisfies Text[],
}
