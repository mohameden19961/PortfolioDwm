/** La structure de Richat (« Œil du Sahara », Mauritanie), dessinée par calcul : des anneaux irréguliers qui ne se croisent jamais. */

const RINGS = [
  { r: 492, fill: '--r1' }, { r: 442, fill: '--r2' }, { r: 398, fill: '--r3' }, { r: 366, fill: '--r4' },
  { r: 316, fill: '--r5' }, { r: 282, fill: '--r6' }, { r: 226, fill: '--r7' }, { r: 188, fill: '--r8' },
  { r: 128, fill: '--r9' }, { r: 84, fill: '--r10' },
]
const CONTOURS = [470, 418, 382, 341, 299, 254, 207, 158, 106, 60, 38]

/** Rayon déformé : les mêmes ondes pour tous les anneaux, qui tournent un peu vers le centre. */
function radius(base: number, angle: number) {
  const twist = (500 - base) / 620
  const a = angle + twist
  const wave = 0.035 * Math.sin(2 * a + 0.6) + 0.022 * Math.sin(3 * a + 2.1) + 0.011 * Math.sin(7 * a + 1.2) + 0.007 * Math.sin(13 * a + 4)
  return base * (0.95 + wave)
}

function ring(base: number) {
  const points: string[] = []
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2
    const r = radius(base, a)
    points.push(`${(500 + r * Math.cos(a)).toFixed(1)} ${(500 + r * 0.95 * Math.sin(a)).toFixed(1)}`)
  }
  return `M${points.join('L')}Z`
}

const fills = RINGS.map((x) => ({ ...x, d: ring(x.r) }))
const contours = CONTOURS.map((r) => ring(r))

export function Richat({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" className={className} aria-hidden="true" focusable="false">
      {fills.map((x) => <path key={x.r} d={x.d} fill={`var(${x.fill})`} />)}
      <g fill="none" stroke="var(--courbe)" strokeWidth="1.2" opacity=".45">
        {contours.map((d, i) => <path key={i} d={d} strokeDasharray={i % 3 === 1 ? '3 7' : undefined} />)}
      </g>
    </svg>
  )
}

/** Une nappe d'eau vue de dessus, au bord irrégulier comme l'Œil du Sahara de l'accueil : le désert là-haut, l'océan ici. */
const DEPTHS = [[492, '--e1'], [446, '--e2'], [372, '--e3'], [262, '--e4']] as const
/** Reflets : des arcs courts, posés à la main pour ne pas former de cercle. */
const GLINTS = [
  [462, 18, 30], [462, 96, 20], [458, 205, 34], [455, 300, 22], [408, 52, 26], [404, 140, 30], [410, 250, 20], [402, 322, 28],
  [322, 8, 24], [316, 100, 34], [320, 196, 22], [314, 284, 30], [216, 40, 40], [210, 160, 36], [220, 262, 44],
]
const at = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  return `${(500 + r * Math.cos(a)).toFixed(1)} ${(500 + r * Math.sin(a)).toFixed(1)}`
}
const depths = DEPTHS.map(([r, fill]) => ({ fill, d: ring(r) }))
const glints = GLINTS.map(([r, from, long]) => `M${at(r, from)}A${r} ${r} 0 0 1 ${at(r, from + long)}`).join('')

export function Water({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1000 1000" className={className} aria-hidden="true" focusable="false">
      {depths.map((x) => <path key={x.fill} d={x.d} fill={`var(${x.fill})`} />)}
      <path d={glints} fill="none" stroke="var(--e5)" strokeWidth="7" strokeLinecap="round" />
    </svg>
  )
}

/** Logo : un « A » en forme de tente, avec l'Œil du Sahara dessous. Même dessin que public/icon.svg. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="11" fill="#0b54e8" />
      <path d="M10.5 37.5 24 10.5l13.5 27" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="33.5" r="5" fill="#ffc24d" />
    </svg>
  )
}

/** Petite version de l'Œil du Sahara, pour les médailles. */
export function Mark({ className = '', color = 'var(--accent)' }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="22" fill="none" stroke={color} strokeWidth="3" />
      <circle cx="24" cy="24" r="14" fill={color} opacity=".35" />
      <circle cx="24" cy="24" r="7.5" fill={color} />
    </svg>
  )
}
