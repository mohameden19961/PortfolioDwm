import { Link } from 'react-router'
import { ProjectStage } from '../components/ProjectStage'
import { ui } from '../data/ui'
import { useLang } from '../i18n'
import { usePageMeta } from '../usePageMeta'

export function NotFound() {
  const { t, to } = useLang()
  usePageMeta(t(ui.notFoundTitle), t(ui.notFoundText))
  return (
    <section className="overflow-clip">
      <div className="page grid items-center gap-10 py-14 lg:grid-cols-2">
        <div className="relative z-10">
          <h1 className="text-[clamp(2.25rem,6vw,4.25rem)]">{t(ui.notFoundTitle)}</h1>
          <p className="mt-5 max-w-[46ch] text-lg">{t(ui.notFoundText)}</p>
          <Link to={to('/')} className="bouton bouton-plein mt-8">{t(ui.home)}</Link>
        </div>
        <ProjectStage />
      </div>
    </section>
  )
}
