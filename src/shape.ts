/** Forme de la structure de Richat, dans un carré de 1000 sur 1000 : un cercle un peu déformé, comme sur le terrain. */

/** Rayon déformé : les mêmes ondes pour tous les anneaux, qui tournent un peu vers le centre. */
function radius(base: number, angle: number) {
  const twist = (500 - base) / 620
  const a = angle + twist
  const wave = 0.035 * Math.sin(2 * a + 0.6) + 0.022 * Math.sin(3 * a + 2.1) + 0.011 * Math.sin(7 * a + 1.2) + 0.007 * Math.sin(13 * a + 4)
  return base * (0.95 + wave)
}

/** Point d'un anneau, écrit « x y ». */
export function point(base: number, angle: number) {
  const r = radius(base, angle)
  return `${(500 + r * Math.cos(angle)).toFixed(1)} ${(500 + r * 0.95 * Math.sin(angle)).toFixed(1)}`
}

/** Anneau complet, en chemin SVG. */
export function ring(base: number) {
  const points = Array.from({ length: 120 }, (_, i) => point(base, (i / 120) * Math.PI * 2))
  return `M${points.join('L')}Z`
}
