import type { Lang, Text } from '../i18n'
import { certificates } from './certificates'
import { alsoLearned, awards, github, skillNames, skills, steps } from './journey'
import { profile } from './profile'
import { earlier, projects } from './projects'
import { ui } from './ui'

/** Ce que la recherche peut trouver. `href` commence par « / » pour une page du site, sinon c'est un lien externe. */
export type Entry = {
  kind: Text
  title: Text
  /** Une ligne sous le titre. */
  detail: Text
  href: Text
  /** Mots que les gens tapent mais qui ne sont pas dans le titre, dans les deux langues. */
  words?: string
  /** Le reste du contenu : cherché aussi, et cité quand c'est là que le mot se trouve. */
  more?: Text[]
}

const same = (s: string): Text => ({ en: s, fr: s })

/** Minuscules sans accents, signe pour signe : la longueur ne change pas, on peut donc surligner le texte d'origine. */
export const fold = (s: string) =>
  Array.from({ length: s.length }, (_, i) => s[i].normalize('NFD')[0].toLowerCase()[0]).join('').replace(/\s/g, ' ').replace(/’/g, "'")

/** Adresse d'un élément précis de l'accueil : `skill-react-typescript`. */
export const anchor = (kind: 'skill' | 'award' | 'step' | 'early' | 'certificate', name: string) =>
  `${kind}-${fold(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

const section = (id: 'about' | 'projects' | 'awards' | 'skills' | 'certificates' | 'path' | 'contact', detail: Text, words: string, more?: Text[]): Entry =>
  ({ kind: ui.kinds.section, title: ui[id], detail, href: same(`/#${id}`), words, more })

const entries: Entry[] = [
  ...projects.map((p): Entry => ({
    kind: ui.kinds.project, title: same(p.name), detail: p.pitch, href: same(`/projects/${p.slug}`), words: p.tools.join(' '),
    more: [same(p.tools.join(', ')), p.role, p.context, p.when, p.problem, ...p.work, p.hard, p.result, p.limits, ...(p.note ? [p.note] : [])],
  })),
  ...skills.flatMap((g) => g.rows.map((row): Entry => ({
    kind: ui.kinds.skill, title: skillNames(row.skills), href: same(`/#${anchor('skill', skillNames(row.skills).en)}`), words: `${g.name.en} ${g.name.fr}`,
    detail: { en: row.proofs.map((p) => p.label.en).join(', '), fr: row.proofs.map((p) => p.label.fr).join(', ') },
  }))),
  { kind: ui.kinds.skill, title: ui.alsoLearned, detail: skillNames(alsoLearned), href: same(`/#${anchor('skill', ui.alsoLearned.en)}`) },
  { kind: ui.kinds.skill, title: ui.design, detail: ui.designIntro, href: same('/projects/mauritanie-explorer#design'), words: 'design system style guide charte graphique maquettes mockups couleurs colours colors' },
  ...certificates.map((c): Entry => ({
    kind: ui.kinds.certificate, title: c.title, href: same(`/#${anchor('certificate', c.slug)}`), words: 'certificate certificat certification',
    detail: { en: `${c.issuer.en}. ${c.date.en}`, fr: `${c.issuer.fr}. ${c.date.fr}` }, more: [c.about],
  })),
  ...awards.map((a): Entry => ({
    kind: ui.kinds.award, title: same(a.title), href: same(`/#${anchor('award', a.title)}`), words: 'award medal hackathon prix médaille concours',
    detail: { en: `${a.place.en}, ${a.event.en}`, fr: `${a.place.fr}, ${a.event.fr}` }, more: [a.detail],
  })),
  { kind: ui.kinds.award, title: ui.githubTitle, detail: ui.githubShort, href: same('/#github'), words: 'ranking open source classement', more: [{ en: `${github.accounts} accounts`, fr: `${github.accounts} comptes` }] },
  ...steps.map((s): Entry => ({
    kind: ui.kinds.step, title: s.title, detail: { en: `${s.dates.en}. ${s.place.en}`, fr: `${s.dates.fr}. ${s.place.fr}` },
    href: same(`/#${anchor('step', s.title.en)}`), words: s.words, more: s.points,
  })),
  ...earlier.map((e): Entry => ({ kind: ui.kinds.project, title: e.name, detail: e.text, href: same(`/#${anchor('early', e.name.en)}`) })),
  section('about', profile.role, 'bio who qui languages langues french english arabic français anglais arabe supnum dwm', profile.about),
  section('projects', ui.projectsIntro, 'work travaux portfolio'),
  section('awards', ui.awardsIntro, 'medals podiums médailles hackathon'),
  section('skills', ui.skillsIntro, 'tools outils stack technologies'),
  section('certificates', ui.certificatesIntro, 'certifications diplomas diplômes'),
  section('path', profile.availability, 'education studies school career formation études école expérience'),
  section('contact', same(profile.email), 'e-mail email mail address hire message internship job freelance adresse courriel recruter écrire stage emploi', [ui.contactTitle, ui.contactText]),
  { kind: ui.kinds.link, title: ui.openCv, detail: profile.role, href: profile.cv, words: 'resume résumé curriculum vitae download télécharger' },
  { kind: ui.kinds.link, title: same('LinkedIn'), detail: same(profile.name), href: same(profile.linkedin), words: 'profile profil' },
  { kind: ui.kinds.link, title: ui.githubProfile, detail: same('mohameden19961'), href: same(profile.github), words: 'code' },
]

/** Nombre de lettres à changer pour passer d'un mot à l'autre : pardonne une faute de frappe. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

const split = (folded: string) => folded.split(/[^a-z0-9+#]+/).filter(Boolean)
export const queryWords = (query: string) => split(fold(query))

/** Place du mot dans un texte : au début d'un mot, ou n'importe où à partir de trois lettres. −1 s'il n'y est pas. */
function find(folded: string, word: string) {
  for (let at = folded.indexOf(word); at >= 0; at = folded.indexOf(word, at + 1)) if (!at || !/[a-z0-9]/.test(folded[at - 1])) return at
  return word.length > 2 ? folded.indexOf(word) : -1
}
const startsWord = (folded: string, word: string) => split(folded).some((w) => w.startsWith(word))

/** Les morceaux d'un texte, avec ceux qui répondent à la recherche. */
export function highlight(text: string, words: string[]): { text: string; hit: boolean }[] {
  const folded = fold(text)
  const hits = words.map((w) => [find(folded, w), w.length]).filter(([at]) => at >= 0).sort((a, b) => a[0] - b[0])
  const parts: { text: string; hit: boolean }[] = []
  let done = 0
  for (const [at, length] of hits) {
    if (at < done) continue
    parts.push({ text: text.slice(done, at), hit: false }, { text: text.slice(at, at + length), hit: true })
    done = at + length
  }
  return [...parts, { text: text.slice(done), hit: false }].filter((p) => p.text)
}

/** La phrase où le mot se trouve, quand ni le titre ni la ligne du dessous ne le montrent. */
function quote(entry: Entry, words: string[], lang: Lang) {
  const shown = fold(`${entry.title[lang]} ${entry.detail[lang]}`)
  const hidden = words.find((w) => find(shown, w) < 0)
  const text = hidden && entry.more?.map((m) => m[lang]).find((m) => find(fold(m), hidden) >= 0)
  if (!hidden || !text) return entry.detail[lang]
  const at = find(fold(text), hidden)
  return at < 60 ? text : `… ${text.slice(text.indexOf(' ', at - 40) + 1)}`
}

export type Result = { entry: Entry; title: string; detail: string; href: string }

/** Tous les mots tapés doivent se trouver quelque part ; un mot dans le titre compte plus que dans le texte. */
export function search(query: string, lang: Lang, limit = 7): Result[] {
  const words = queryWords(query)
  if (!words.length) return []
  const other = lang === 'fr' ? 'en' : 'fr'
  const rank = (score: (entry: Entry, word: string) => number) =>
    entries
      .map((entry) => {
        const each = words.map((w) => score(entry, w))
        return { entry, score: each.includes(0) ? 0 : each.reduce((a, b) => a + b) }
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)

  let found = rank((e, w) => {
    const title = fold(e.title[lang])
    if (title.startsWith(w)) return 14
    if (fold(e.title[other]) === w) return 12
    if (startsWord(title, w)) return 10
    const near = fold(`${e.title[other]} ${e.words ?? ''} ${e.detail[lang]}`)
    if (startsWord(near, w)) return 6
    if (w.length < 2) return 0
    if ([e.detail[other], ...(e.more ?? []).flatMap((m) => [m.en, m.fr])].some((m) => (w.length > 2 ? startsWord(fold(m), w) : split(fold(m)).includes(w)))) return 2
    return w.length > 2 && `${title} ${near}`.includes(w) ? 1 : 0
  })
  found = found.length ? found : rank((e, w) => {
    const allowed = w.length > 7 ? 2 : w.length > 3 ? 1 : 0
    return allowed && split(fold(`${e.title.en} ${e.title.fr} ${e.words ?? ''}`)).some((x) => distance(w, x) <= allowed || distance(w, x.slice(0, w.length)) <= allowed) ? 1 : 0
  })
  return found.slice(0, limit).map(({ entry }) => ({ entry, title: entry.title[lang], detail: quote(entry, words, lang), href: entry.href[lang] }))
}
