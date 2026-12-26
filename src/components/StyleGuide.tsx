import guideFull from '../assets/design/charte-complete.webp'
import { sheets, type Sheet } from '../data/design'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { ExternalLink } from './ExternalLink'

function SheetImage({ sheet }: { sheet: Sheet }) {
  const { t } = useLang()
  const { big, phone } = sheet
  return (
    <picture className={phone ? undefined : 'max-sm:hidden'}>
      {phone && <source media="(max-width: 639px)" srcSet={phone.src} width={phone.width} height={phone.height} />}
      <img src={big.src} width={big.width} height={big.height} alt={t(sheet.alt)} loading="lazy" decoding="async" className="h-auto w-full" />
    </picture>
  )
}

/** La charte graphique dessinée dans Figma, montrée dans l'étude de cas de son projet. */
export function StyleGuide() {
  const { t } = useLang()
  return (
    <>
      <div lang="fr" className="overflow-hidden rounded-lg bg-[#f4f8f5] pb-4 shadow-[0_.6rem_1.6rem_rgb(10_27_56/.14)] sm:pb-6">
        <SheetImage sheet={sheets.title} />
        <div className="grid items-start gap-y-5 pt-5 sm:gap-y-2 md:grid-cols-2">
          <div className="grid gap-y-5 sm:gap-y-2"><SheetImage sheet={sheets.colours} /><SheetImage sheet={sheets.icons} /></div>
          <div className="grid gap-y-5 sm:gap-y-2"><SheetImage sheet={sheets.parts} /><SheetImage sheet={sheets.type} /></div>
        </div>
      </div>
      <p className="mt-4"><ExternalLink href={guideFull} className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent lien">{t(ui.fullGuide)}</ExternalLink></p>
    </>
  )
}
