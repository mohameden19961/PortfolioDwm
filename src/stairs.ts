/** Escalier du parcours (grand écran) : la montée au défilement, et la taille de chaque texte selon sa longueur. */

const GAP = 28 // air entre un texte et l'escalier, en px
const TITLE = [44, 132] // taille du titre, du plus long au plus court, en px
const BODY = [17, 27] // taille du reste
const COMFORT = 22 // taille du reste souhaitée, tant que le titre garde au moins BIG
const BIG = 72

const EARLY = 0.4 // une étape commence quand il lui reste cette part de sa hauteur à parcourir
const SPRING = 9 // vitesse de la montée : environ 0,6 s d'une marche à l'autre

/**
 * Le défilement choisit l'étape, l'escalier y monte d'un seul geste et s'y arrête.
 * Il ne reste donc jamais entre deux marches, où que l'on cesse de défiler, et chaque texte se lit immobile.
 * La fonction rendue place l'escalier et répond vrai tant qu'il bouge.
 */
export function climber() {
  let goal = -1 // étape visée
  let from = 0 // étape quittée
  let place = 0
  let speed = 0
  let last = 0
  return (items: HTMLElement[], stairs: HTMLElement, calm: boolean) => {
    const line = stairs.getBoundingClientRect().top + items[0].offsetHeight * EARLY
    let i = 0
    while (i < items.length - 1 && items[i + 1].getBoundingClientRect().top <= line) i++

    const time = performance.now()
    if (goal < 0 || calm) {
      place = from = i
      speed = 0
    } else if (i !== goal) {
      if (place === goal) last = time
      from = Math.round(place)
    }
    goal = i
    // Ressort sans rebond : il repart en douceur même si l'étape visée change pendant la montée.
    const dt = Math.min(0.1, (time - last) / 1000)
    last = time
    const away = place - goal
    const push = speed + SPRING * away
    const fade = Math.exp(-SPRING * dt)
    place = goal + (away + push * dt) * fade
    speed = (speed - SPRING * push * dt) * fade
    if (Math.abs(place - goal) < 0.0005 && Math.abs(speed) < 0.01) {
      place = goal
      speed = 0
    }

    stairs.style.setProperty('--ou', place.toFixed(4))
    // Un seul texte à la fois : celui que l'on quitte s'efface avant que le suivant sorte de derrière l'escalier.
    items.forEach((item, n) => {
      const seen = n === goal || n === from ? (0.45 - Math.abs(place - n)) / 0.35 : 0
      item.style.setProperty('--vu', Math.min(1, Math.max(0, seen)).toFixed(3))
      item.toggleAttribute('data-now', n === goal)
    })
    stairs.querySelectorAll('.marche').forEach((step, n) => step.toggleAttribute('data-now', n === Math.round(place)))
    return place !== goal
  }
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
