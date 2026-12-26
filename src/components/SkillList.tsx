import sprite from '../assets/skills.svg?url&no-inline'
import type { Skill } from '../data/journey'
import { useLang } from '../i18n'

/**
 * Des compétences côte à côte : le dessin aide à repérer, le nom dit ce que c'est.
 * La largeur minimale aligne le deuxième dessin d'une ligne à l'autre, et quatre outils se rangent deux par deux.
 */
export function SkillList({ list }: { list: Skill[] }) {
  const { t } = useLang()
  return (
    <ul className={`flex flex-wrap gap-x-3 sm:gap-x-6 ${list.length === 4 ? 'max-w-88' : ''}`}>
      {list.map((s) => (
        <li key={s.name.en} className="flex min-h-13 min-w-29 items-center gap-2.5 font-semibold">
          <span className="grid size-10 shrink-0 place-items-center rounded-[.625rem] bg-white outline -outline-offset-1 outline-trait dark:bg-[#eef4ff] dark:outline-none">
            <svg aria-hidden="true" width="24" height="24"><use href={`${sprite}#${s.icon}`} /></svg>
          </span>
          {t(s.name)}
        </li>
      ))}
    </ul>
  )
}
