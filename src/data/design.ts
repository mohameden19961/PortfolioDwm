import type { Text } from '../i18n'
import title from '../assets/design/titre.webp'
import titlePhone from '../assets/design/titre-tel.webp'
import colours from '../assets/design/couleurs.webp'
import coloursPhone from '../assets/design/couleurs-tel.webp'
import parts from '../assets/design/composants.webp'
import partsPhone from '../assets/design/composants-tel.webp'
import type_ from '../assets/design/typographie.webp'
import typePhone from '../assets/design/typographie-tel.webp'
import icons from '../assets/design/icones.webp'

type Picture = { src: string; width: number; height: number }
/** Planche de la charte. `phone` : un recadrage plus lisible sur petit écran ; sans lui, la planche n'y est pas montrée. */
export type Sheet = { big: Picture; phone?: Picture; alt: Text }

/** Charte graphique de Mauritanie Explorer. */
export const sheets = {
  title: {
    big: { src: title, width: 2400, height: 420 },
    phone: { src: titlePhone, width: 900, height: 230 },
    alt: { en: 'Title of the style guide: “Charte graphique, Mauritania Explorer”.', fr: 'Titre : « Charte graphique, Mauritania Explorer ».' },
  },
  colours: {
    big: { src: colours, width: 1200, height: 710 },
    phone: { src: coloursPhone, width: 900, height: 589 },
    alt: { en: 'Colours: oasis green, Sahara ochre, four neutrals and three states, with their contrast ratios.', fr: 'Couleurs : vert Oasis, ocre Sahara, quatre neutres et trois états, avec leurs contrastes.' },
  },
  parts: {
    big: { src: parts, width: 1200, height: 600 },
    phone: { src: partsPhone, width: 900, height: 327 },
    alt: { en: 'Components: buttons, form fields, badges, tab bar and destination card.', fr: 'Composants : boutons, champs de saisie, badges, barre d’onglets et carte de destination.' },
  },
  type: {
    big: { src: type_, width: 1200, height: 450 },
    phone: { src: typePhone, width: 900, height: 328 },
    alt: { en: 'Type: the Nunito typeface and its six text styles.', fr: 'Typographie : la police Nunito et ses six styles de texte.' },
  },
  icons: {
    big: { src: icons, width: 1200, height: 240 },
    alt: { en: 'Eight line icons, from destination to explore.', fr: 'Huit icônes au trait, de la destination à l’exploration.' },
  },
} satisfies Record<string, Sheet>
