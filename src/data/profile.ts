import type { Text } from '../i18n'

/** Qui je suis, mes liens et les textes des grandes sections. */
export const profile = {
  name: 'Abdy Mohameden',
  email: 'abdymohameden439@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abdy-mohameden-06953a329/',
  github: 'https://github.com/mohameden19961',
  siteCode: 'https://github.com/mohameden19961/PortfolioDwm',
  cv: { en: '/cv/abdy-mohameden-cv-en.pdf', fr: '/cv/abdy-mohameden-cv-fr.pdf' },
  role: {
    en: 'Full-stack developer and UX/UI designer',
    fr: 'Développeur full stack et designer UX/UI',
  },
  intro: {
    en: 'I design the screens, then build them and the server behind them. I am in the third year of my bachelor’s degree in Nouakchott, Mauritania.',
    fr: 'Je dessine les écrans, puis je les construis, avec le serveur derrière. Je suis en troisième année de licence à Nouakchott, en Mauritanie.',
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
      en: 'I came to code from mathematics. After a baccalaureate in series C, I joined SupNum in October 2024 to study web and multimedia development.',
      fr: 'Je suis venu au code par les mathématiques. Après un bac série C, je suis entré à SupNum en octobre 2024 pour étudier le développement web et multimédia.',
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
