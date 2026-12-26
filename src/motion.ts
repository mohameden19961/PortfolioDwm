/** Le visiteur demande moins de mouvement. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Vrai quand un trait de temps est allé au bout. Chrome annonce parfois une fin de 0 seconde au moment où il relance
 * une animation en pause : elle continue en réalité, et la croire ferait tourner la file bien trop tôt.
 */
export const timeIsUp = (e: { elapsedTime: number }, time: number) => e.elapsedTime * 1000 > time * 0.9
