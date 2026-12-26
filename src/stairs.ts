/** Escalier du parcours (grand écran) : la montée au défilement, et la taille de chaque texte selon sa longueur. */

const GAP = 28 // air entre un texte et l'escalier, en px
const TITLE = [44, 132] // taille du titre, du plus long au plus court, en px
const BODY = [17, 27] // taille du reste
const COMFORT = 22 // taille du reste souhaitée, tant que le titre garde au moins BIG
const BIG = 72

/** Monte jusqu'à l'étape lue : on lit d'abord, puis on passe à la marche suivante. */
export function climb(items: HTMLElement[], stairs: HTMLElement, jump: boolean) {
  const top = stairs.getBoundingClientRect().top
  const tops = items.map((item) => item.getBoundingClientRect().top - top)
  let i = 0
  while (i < items.length - 1 && tops[i + 1] <= 0) i++
  const through = i < items.length - 1 ? -tops[i] / (tops[i + 1] - tops[i]) : 0
  const way = Math.min(1, Math.max(0, (through - 0.4) / 0.5))
  const k = jump ? Math.round(way) : way
  const place = i + k * k * (3 - 2 * k)
  stairs.style.setProperty('--ou', place.toFixed(4))
  // Un seul texte à la fois : le premier s'efface avant que le suivant sorte de derrière l'escalier.
  items.forEach((item, n) => {
    const seen = n === i ? 1 - k / 0.4 : n === i + 1 ? (k - 0.4) / 0.4 : 0
    item.style.setProperty('--vu', Math.min(1, Math.max(0, seen)).toFixed(3))
  })
  for (const group of [items, [...stairs.querySelectorAll('.marche')]]) group.forEach((item, n) => item.toggleAttribute('data-now', n === Math.round(place)))
}

/** Donne à chaque texte la plus grande taille qui le laisse entier à côté de l'escalier. */
export function fit(items: HTMLElement[], stairs: HTMLElement) {
  const world = stairs.firstElementChild as HTMLElement
  const steps = [...world.children] as HTMLElement[]
  const width = steps[0].offsetWidth
  const rise = steps[0].offsetTop - steps[1].offsetTop
  const year = steps[0].querySelector<HTMLElement>('.an')!.offsetHeight
  const label = steps[0].querySelector<HTMLElement>('.quand')!.offsetHeight + 16
  const left = stairs.getBoundingClientRect().left

  items.forEach((item, i) => {
    const fact = item.firstElementChild as HTMLElement
    const title = fact.querySelector('h3')!
    const start = parseFloat(getComputedStyle(fact).top) - parseFloat(getComputedStyle(stairs).top)
    /** Vrai si aucune ligne de texte ne passe derrière une marche ou une année quand l'escalier est arrêté sur cette étape. */
    const clear = (nodes: Iterable<Element>) => {
      const y = fact.getBoundingClientRect().top - start
      for (const node of nodes) {
        const range = document.createRange()
        range.selectNodeContents(node)
        for (const line of range.getClientRects()) {
          const right = line.right - left + GAP
          if (right > stairs.offsetWidth + GAP) return false
          for (let k = Math.max(-1, -i); k < steps.length - i; k++) {
            const ceiling = world.offsetTop - k * rise - year - (k ? 0 : label)
            if (right > world.offsetLeft + k * width && line.bottom - y + GAP / 2 > ceiling) return false
          }
        }
      }
      return true
    }
    const largest = (name: string, [low, high]: number[], fits: () => boolean) => {
      while (high - low > 1) {
        const middle = (low + high) / 2
        fact.style.setProperty(name, `${middle}px`)
        if (fits()) low = middle
        else high = middle
      }
      fact.style.setProperty(name, `${Math.floor(low)}px`)
      return low
    }
    // Le titre laisse au reste la place d'être lu en taille normale, puis le reste grandit s'il lui reste de la place.
    const all = [...fact.children]
    const titleFor = (body: number) => {
      fact.style.setProperty('--corps', `${body}px`)
      return largest('--titre', TITLE, () => clear([title]) && clear(all))
    }
    if (titleFor(COMFORT) < BIG) titleFor(BODY[0])
    largest('--corps', BODY, () => clear(all))
  })
}
