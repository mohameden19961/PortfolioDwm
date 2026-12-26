import type { ReactNode } from 'react'
import { Richat } from './Richat'

/** Le bas d'un paysage : garde ses proportions, et montre sa partie droite quand l'écran est étroit. */
function Ground({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 1600 260" preserveAspectRatio="xMaxYMax slice" className="absolute inset-x-0 bottom-0 h-[max(9.5rem,16.25vw)] w-full">
      {children}
    </svg>
  )
}

/** Les plateaux de l'Adrar, les dunes et une khaïma ; l'Œil du Sahara se lève à la place du soleil. */
function Sahara() {
  return (
    <>
      <Richat className="absolute right-[5%] bottom-[2.25rem] w-[clamp(8rem,28vw,30rem)] sm:bottom-[2.2vw]" />
      <Ground>
        <path fill="var(--s1)" d="M0 128L70 122L96 92L300 88L318 104L420 106L446 132L560 138L596 116L742 113L770 140L960 150L1010 128L1180 124L1204 146L1340 150L1368 118L1600 112V260H0Z" />
        <path fill="var(--s2)" d="M82 108L309 101L318 104L420 106L436 122L76 124ZM583 124L751 122L764 134L574 133ZM996 134L1190 131L1200 143L980 145ZM1362 126L1600 121V138L1350 142Z" />
        <path fill="var(--s3)" d="M0 176C130 142 260 150 372 170C520 196 610 158 742 146C850 137 930 170 1040 178C1190 188 1290 140 1420 134C1500 131 1560 146 1600 156V260H0Z" />
        <path fill="var(--s4)" d="M742 146C850 137 930 170 1040 178C1068 180 1094 180 1120 178V240H800C770 226 822 214 836 196C846 178 800 158 742 146ZM1420 134C1500 131 1560 146 1600 156V230H1500C1476 214 1512 200 1510 184C1508 164 1466 146 1420 134Z" />
        <g transform="translate(1086 131)">
          <path fill="var(--s8)" d="M0 47C22 40 38 22 47 0C56 22 74 40 100 46L92 50H6Z" />
          <path fill="var(--s9)" d="M47 0C56 22 74 40 100 46L92 50H62C60 32 54 16 47 0Z" />
          <path fill="var(--s7)" d="M38 50C42 40 45 32 47 24C50 32 54 40 58 50Z" />
        </g>
        <path fill="var(--s5)" d="M0 214C180 176 330 190 470 208C640 230 800 226 940 200C1100 170 1220 168 1330 190C1440 212 1530 206 1600 194V260H0Z" />
        <path fill="var(--s6)" d="M1200 176C1250 176 1290 182 1330 190C1440 212 1530 206 1600 194V260H1150C1136 250 1176 242 1206 230C1242 214 1232 192 1200 176ZM236 188C310 187 400 199 470 208C540 217 605 222 664 222C600 236 540 248 500 260H214C206 250 236 242 262 230C292 216 276 200 236 188Z" />
        <g fill="none" stroke="var(--s6)" strokeWidth="1.5" strokeLinecap="round" opacity=".55">
          <path d="M20 226C80 210 140 206 206 212M30 243C90 228 140 224 200 228M790 238C880 230 980 214 1110 208M760 252C870 244 990 230 1120 226" />
        </g>
      </Ground>
    </>
  )
}

/** Le dessin en haut de chaque étude de cas. Ses couleurs, claires et sombres, sont dans index.css. */
const art = { sahara: Sahara }
export type SceneName = keyof typeof art

export function Scene({ name }: { name: SceneName }) {
  const Art = art[name]
  return <div aria-hidden="true"><Art /></div>
}
