import type { ReactNode } from 'react'
import { Richat } from './Richat'

/** Le grand motif, à droite, posé derrière le sol. */
const FOCAL = 'absolute right-[5%] bottom-[2.25rem] w-28 sm:bottom-[2.2vw] sm:w-[23vw] lg:w-[min(28vw,30rem)]'

function Focal({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 500 500" className={FOCAL}>{children}</svg>
}

/** Le bas d'un paysage : garde ses proportions, et montre sa partie droite quand l'écran est étroit. */
function Ground({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 1600 260" preserveAspectRatio="xMaxYMax slice" className="absolute inset-x-0 bottom-0 h-[max(min(9.5rem,42vw),16.25vw)] w-full">
      {children}
    </svg>
  )
}

/** Les plateaux de l'Adrar, les dunes et une khaïma ; l'Œil du Sahara se lève à la place du soleil. */
function Sahara() {
  return (
    <>
      <Richat className={FOCAL} />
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

/** Boîte de médicament posée sur `y`. */
function Pack({ x, y, w, h, c, mark = 'var(--s8)' }: { x: number; y: number; w: number; h: number; c: string; mark?: string }) {
  return (
    <g transform={`translate(${x} ${y - h})`}>
      <rect width={w} height={h} rx="4" fill={c} />
      <rect y={h * 0.52} width={w} height={h * 0.2} fill={mark} />
      <rect x={w * 0.16} y={h * 0.2} width={w * 0.5} height="5" rx="2.5" fill={mark} opacity=".8" />
    </g>
  )
}

/** Flacon posé sur `y`. */
function Flask({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y - h})`}>
      <rect x={w * 0.2} width={w * 0.6} height={h * 0.2} rx="3" fill="var(--s4)" />
      <rect y={h * 0.2} width={w} height={h * 0.8} rx="9" fill={c} />
      <rect y={h * 0.42} width={w} height={h * 0.34} fill="var(--s8)" />
    </g>
  )
}

/** Gélule à deux couleurs couchée sur `y`. */
function Pill({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y - 20})`}>
      <rect width="54" height="20" rx="10" fill="var(--s8)" />
      <path d="M27 0H10A10 10 0 0 0 10 20H27Z" fill={c} />
    </g>
  )
}

/** La coupe d'Hygie, symbole de la pharmacie : le serpent tourne autour du pied, passe derrière la coupe et se penche pour boire. */
function Hygieia({ cup, snake }: { cup: string; snake: string }) {
  return (
    <g transform="translate(207 6) scale(.86)">
      <path fill="none" stroke={snake} strokeWidth="8" d="M75 22C73 12 65 7 54 7C41 7 31 16 31 29C31 48 68 44 68 57C68 67 34 61 34 71" />
      <path fill={cup} d="M13 30H87A2.5 2.5 0 0 1 87 35H86C84 48 70 55 54 56V84C54 92 71 90 72 97H28C29 90 46 92 46 84V56C30 55 16 48 14 35H13A2.5 2.5 0 0 1 13 30Z" />
      <path fill="none" stroke={snake} strokeWidth="8" strokeLinecap="round" d="M34 70C34 80 58 73 67 81" />
      <path fill={snake} d="M69 17C70 11 81 11 82 18C83 24 80 30 76 30S68 23 69 17Z" />
      <circle cx="77.5" cy="19" r="1.8" fill="var(--s10)" />
    </g>
  )
}

/** Une armoire de pharmacie et son comptoir. La boîte orange est celle qui périme en premier : c'est elle qu'on vend. */
function Pharmacy() {
  const [navy, blue, green, orange, amber] = ['var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)', 'var(--s11)']
  return (
    <>
      <Focal>
        <rect x="40" width="420" height="500" rx="18" fill="var(--s10)" />
        <Hygieia cup="var(--s12)" snake={navy} />
        <rect x="62" y="96" width="376" height="318" fill="var(--s9)" />
        <Pack x={78} y={192} w={50} h={78} c={blue} /><Pack x={132} y={192} w={38} h={62} c={navy} /><Pack x={174} y={192} w={56} h={70} c={green} />
        <Flask x={250} y={192} w={42} h={80} c={amber} /><Flask x={298} y={192} w={42} h={66} c={amber} /><Pack x={356} y={192} w={64} h={52} c={blue} />
        <Flask x={82} y={302} w={48} h={84} c={blue} /><Flask x={136} y={302} w={48} h={84} c={blue} />
        <Pack x={204} y={302} w={44} h={74} c={orange} /><Pack x={252} y={302} w={44} h={74} c={green} /><Pack x={300} y={302} w={44} h={74} c={green} /><Pack x={360} y={302} w={58} h={60} c={navy} />
        <Pack x={78} y={412} w={74} h={44} c={green} /><Pack x={78} y={366} w={74} h={34} c={navy} /><Flask x={172} y={412} w={52} h={86} c={amber} />
        <Pack x={242} y={412} w={48} h={80} c={blue} /><Pack x={294} y={412} w={48} h={80} c={blue} /><Pack x={360} y={412} w={58} h={66} c={green} />
        <path fill="var(--s10)" d="M62 192H438V204H62ZM62 302H438V314H62ZM62 412H438V424H62Z" />
        <path fill="var(--s9)" d="M62 436H244V500H62ZM256 436H438V500H256Z" /><path stroke="var(--s10)" strokeWidth="6" strokeLinecap="round" d="M138 452H168M332 452H362" />
      </Focal>
      <Ground>
        <Pack x={110} y={188} w={58} h={78} c={orange} /><Pack x={186} y={188} w={58} h={78} c={green} /><Pack x={250} y={188} w={58} h={78} c={green} /><Pack x={314} y={188} w={58} h={78} c={green} />
        <Flask x={452} y={188} w={50} h={98} c={amber} /><Flask x={512} y={188} w={44} h={74} c={amber} />
        <Pill x={600} y={188} c={blue} /><Pill x={664} y={188} c={blue} /><Pill x={632} y={168} c={orange} />
        <Pack x={766} y={188} w={84} h={42} c={navy} /><Pack x={776} y={146} w={64} h={30} c={blue} />
        <Pack x={1004} y={188} w={46} h={70} c={orange} /><Pill x={1054} y={188} c={blue} /><Flask x={1558} y={188} w={36} h={70} c={amber} />
        <path fill="var(--s2)" d="M0 200H1600V260H0Z" />
        <path fill="var(--s3)" d="M0 200H1600V208H0ZM198 208H202V260H198ZM398 208H402V260H398ZM598 208H602V260H598ZM798 208H802V260H798ZM998 208H1002V260H998ZM1198 208H1202V260H1198ZM1398 208H1402V260H1398Z" />
        <path fill="var(--s1)" d="M0 186H1600V200H0Z" />
      </Ground>
    </>
  )
}

/** Socle de musée sous verre ; le contour en tirets annonce un objet imaginé, comme dans le vrai musée. */
function Exhibit({ x, imagined = false, children }: { x: number; imagined?: boolean; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="8" y="152" width="80" height="50" fill="var(--s5)" />
      <rect y="146" width="96" height="10" rx="2" fill="var(--s6)" />
      <rect x="6" y="76" width="84" height="70" fill="var(--s9)" stroke={imagined ? 'var(--s6)' : 'var(--s11)'} strokeWidth="2.5" strokeDasharray={imagined ? '7 5' : undefined} />
      {children}
    </g>
  )
}

/** Un musée : des arches, des objets réels, puis des objets imaginés, et la Terre au fond. */
function Museum() {
  return (
    <>
      <Focal>
        <path fill="var(--s1)" d="M20 500V250A230 230 0 0 1 480 250V500Z" />
        <path fill="var(--s11)" d="M56 500V250A194 194 0 0 1 444 250V500Z" />
        <path fill="var(--s10)" d="M92 500V250A158 158 0 0 1 408 250V500Z" />
        <path fill="var(--s7)" d="M122 500V250A128 128 0 0 1 378 250V500Z" />
        <path fill="var(--s12)" d="M140 500V250A110 110 0 0 1 360 250V500Z" />
        <circle cx="250" cy="284" r="76" fill="var(--s10)" />
        <path fill="var(--s6)" d="M204 240C222 222 246 220 258 230C262 246 244 250 240 264C228 272 212 268 200 276C190 262 194 250 204 240ZM262 268C284 256 306 262 316 274C318 300 300 330 280 336C272 318 276 306 262 296C254 286 254 276 262 268ZM196 300C212 296 226 306 224 322C220 332 214 334 208 330C200 322 196 312 196 300Z" />
        <ellipse cx="250" cy="284" rx="100" ry="26" fill="none" stroke="var(--s6)" strokeWidth="5" transform="rotate(-18 250 284)" />
        <path fill="var(--s5)" d="M196 380H304V396H292V500H208V396H196Z" />
      </Focal>
      <Ground>
        {[-9, 161, 331, 501, 671, 1566].map((x) => (
          <g key={x}>
            <path fill="var(--s1)" d={`M${x} 190V120a62 62 0 0 1 124 0V190Z`} />
            <path fill="var(--s2)" d={`M${x + 14} 190V120a48 48 0 0 1 96 0V190Z`} />
          </g>
        ))}
        <path fill="var(--s3)" d="M0 186H1600V260H0Z" />
        <path fill="var(--s4)" d="M0 186H1600V192H0ZM0 214H1600V217H0ZM280 192L180 260H188L286 192ZM520 192L462 260H470L526 192ZM760 192L744 260H752L766 192ZM1000 192L1026 260H1034L1006 192ZM1240 192L1308 260H1316L1246 192ZM1480 192L1590 260H1598L1486 192Z" />
        <Exhibit x={90}>
          <rect x="33" y="84" width="30" height="56" rx="6" fill="var(--s5)" /><rect x="37" y="91" width="22" height="38" rx="2" fill="var(--s7)" /><circle cx="48" cy="134.5" r="2.5" fill="var(--s7)" />
        </Exhibit>
        <Exhibit x={260}>
          <path fill="var(--s10)" d="M48 80C58 90 60 104 58 122H38C36 104 38 90 48 80Z" /><path fill="var(--s6)" d="M38 108L28 128H38ZM58 108L68 128H58ZM43 124H53L48 142Z" /><circle cx="48" cy="102" r="5" fill="var(--s7)" />
        </Exhibit>
        <Exhibit x={430}>
          <path fill="var(--s8)" stroke="var(--s6)" strokeWidth="2.5" d="M48 104C38 94 26 93 16 97V134C26 130 38 131 48 140C58 131 70 130 80 134V97C70 93 58 94 48 104Z" /><path fill="none" stroke="var(--s5)" strokeWidth="2.5" strokeLinecap="round" d="M23 106C30 104 36 106 41 110M23 116C30 114 36 116 41 120M73 106C66 104 60 106 55 110M73 116C66 114 60 116 55 120" />
        </Exhibit>
        <Exhibit x={600} imagined>
          <path fill="var(--s10)" d="M20 140A28 28 0 0 1 76 140Z" /><path fill="var(--s7)" d="M41 140V128A7 7 0 0 1 55 128V140Z" /><path stroke="var(--s6)" strokeWidth="3" d="M48 112V88" /><path fill="var(--s6)" d="M48 86L64 92L48 98Z" />
        </Exhibit>
        <Exhibit x={770} imagined>
          <path fill="var(--s10)" d="M22 120H74C70 134 60 140 48 140C36 140 26 134 22 120Z" /><path stroke="var(--s5)" strokeWidth="3" d="M48 120V96" /><path fill="var(--s6)" d="M48 104C34 104 28 96 28 86C42 86 48 94 48 104ZM48 98C48 88 54 82 68 82C68 92 60 98 48 98Z" />
        </Exhibit>
        <g fill="var(--s5)">
          <circle cx="1020" cy="122" r="10" /><path d="M1004 152C1004 140 1010 135 1020 135C1030 135 1036 140 1036 152V176H1031V212H1022V180H1018V212H1009V176H1004Z" />
          <circle cx="1056" cy="150" r="8" /><path d="M1044 174C1044 165 1048 161 1056 161C1064 161 1068 165 1068 174V190H1064V214H1058V194H1054V214H1048V190H1044Z" />
        </g>
      </Ground>
    </>
  )
}

/** Balles photographiées à intervalles égaux : les écarts suivent la vraie formule de la chute. */
const thrown = Array.from({ length: 11 }, (_, i) => ({ x: 330 + 58 * i, y: 172 - 3.76 * i * (10 - i) }))

/** La Lune, une balle lancée, et la plume qui tombe à la même vitesse que le marteau. */
function Space() {
  return (
    <>
      <Focal>
        <g fill="none" stroke="var(--s9)" strokeWidth="2">
          <circle cx="250" cy="240" r="236" opacity=".3" /><circle cx="250" cy="240" r="190" strokeDasharray="4 10" opacity=".6" />
        </g>
        <ellipse cx="250" cy="240" rx="226" ry="62" fill="none" stroke="var(--s9)" strokeWidth="5" transform="rotate(-20 250 240)" />
        <circle cx="250" cy="240" r="132" fill="var(--s6)" />
        <path fill="var(--s7)" d="M250 108A132 132 0 0 0 124 200C170 214 230 184 282 176C322 170 346 176 364 174A132 132 0 0 0 250 108Z" />
        <path fill="var(--s8)" d="M121 270C190 292 250 254 312 252C344 250 366 256 381 252A132 132 0 0 1 137 308C130 296 124 284 121 270Z" />
        <path fill="none" stroke="var(--s9)" strokeWidth="5" d="M-226 0A226 62 0 0 0 226 0" transform="translate(250 240) rotate(-20)" />
        <circle cx="98" cy="342" r="20" fill="var(--s10)" /><circle cx="416" cy="74" r="13" fill="var(--s7)" /><circle cx="60" cy="240" r="8" fill="var(--s8)" />
      </Focal>
      <Ground>
        <path fill="var(--s1)" d="M0 168C120 140 220 150 340 164C480 180 600 150 760 150C900 150 980 176 1120 172C1280 166 1400 128 1600 150V260H0Z" />
        <path fill="var(--s2)" d="M0 196C200 176 380 180 560 186C780 194 1000 188 1180 184C1340 180 1480 184 1600 190V260H0Z" />
        <g fill="var(--s3)">
          <ellipse cx="170" cy="216" rx="78" ry="13" /><ellipse cx="640" cy="236" rx="110" ry="15" /><ellipse cx="880" cy="208" rx="46" ry="7" /><ellipse cx="1240" cy="228" rx="120" ry="17" /><ellipse cx="1490" cy="206" rx="52" ry="8" /><ellipse cx="400" cy="208" rx="30" ry="5" />
        </g>
        <g fill="var(--s4)">
          <path d="M92 216A78 13 0 0 1 248 216A78 9 0 0 0 92 216ZM530 236A110 15 0 0 1 750 236A110 10 0 0 0 530 236ZM1120 228A120 17 0 0 1 1360 228A120 11 0 0 0 1120 228ZM1438 206A52 8 0 0 1 1542 206A52 5 0 0 0 1438 206Z" />
        </g>
        {thrown.map((b, i) => <circle key={b.x} cx={b.x} cy={b.y} r="10" fill="var(--s10)" opacity={(0.25 + 0.075 * i).toFixed(2)} />)}
        <g transform="translate(1000 92)">
          <path fill="none" stroke="var(--s9)" strokeWidth="2.5" strokeDasharray="3 7" strokeLinecap="round" d="M14 -14V-44M66 -14V-44" />
          <path fill="var(--s11)" stroke="var(--s9)" strokeWidth="2" d="M14 44C-2 32 -2 8 14 -8C30 8 30 32 14 44Z" /><path stroke="var(--s9)" strokeWidth="2.5" strokeLinecap="round" d="M14 6V56" />
          <path fill="var(--s9)" d="M46 -8H82V10H72V14H60V10H46Z" /><rect x="62" y="12" width="8" height="44" rx="3" fill="var(--s10)" />
        </g>
      </Ground>
    </>
  )
}

/** Verre posé sur le comptoir, rempli de 0 à 1. */
function Glass({ x, fill }: { x: number; fill: number }) {
  const [top, bottom, height] = [76, 56, 84]
  const y = height * (1 - fill)
  const inset = (at: number) => ((top - bottom) / 2) * (at / height)
  const band = (from: number, to: number) => `M${inset(from)} ${from}H${top - inset(from)}L${top - inset(to)} ${to}H${inset(to)}Z`
  const foam = Math.min(height, y + 14)
  return (
    <g transform={`translate(${x} ${188 - height})`}>
      <path fill="var(--s10)" d={band(0, height)} />
      <path fill="var(--s8)" d={band(foam, height)} />
      <path fill="var(--s7)" d={band(Math.min(height, foam + (height - foam) * 0.45), height)} />
      <path fill="var(--s9)" d={band(y, foam)} />
      <path fill="none" stroke="var(--s12)" strokeWidth="2.5" strokeLinejoin="round" d={band(0, height)} />
    </g>
  )
}

const BEANS = [[70, 232, 20], [230, 240, -30], [392, 230, 40], [560, 242, 10], [742, 232, -20], [905, 240, 35], [1066, 232, -35], [1120, 244, 15], [1330, 238, -10], [1520, 232, 30]]

/** La machine à café, et des verres qui se remplissent l'un après l'autre comme une barre de chargement. */
function Coffee() {
  return (
    <>
      <Focal>
        <path fill="var(--s12)" d="M142 12H358L338 76H162Z" />
        <path fill="var(--s7)" d="M156 44C176 28 196 46 214 34C236 22 252 44 274 34C296 24 318 40 344 36L333 70H167Z" />
        <rect x="70" y="72" width="360" height="142" rx="26" fill="var(--s4)" />
        <rect x="104" y="106" width="150" height="64" rx="10" fill="var(--s5)" /><rect x="120" y="132" width="118" height="12" rx="6" fill="var(--s4)" /><rect x="120" y="132" width="82" height="12" rx="6" fill="var(--s6)" />
        <circle cx="296" cy="138" r="13" fill="var(--s13)" /><circle cx="336" cy="138" r="13" fill="var(--s6)" /><circle cx="376" cy="138" r="13" fill="var(--s12)" />
        <rect x="104" y="212" width="292" height="222" fill="var(--s5)" />
        <rect x="212" y="212" width="76" height="30" rx="6" fill="var(--s12)" /><path fill="var(--s12)" d="M228 240H272L264 260H236Z" />
        <rect x="245" y="258" width="10" height="100" fill="var(--s8)" />
        <path fill="var(--s10)" d="M184 290H316L300 424H200Z" /><path fill="var(--s8)" d="M192 356H308L300 424H200Z" /><path fill="var(--s7)" d="M196 390H304L300 424H200Z" /><path fill="var(--s9)" d="M190 340H310L308 358H192Z" />
        <path fill="none" stroke="var(--s12)" strokeWidth="4" strokeLinejoin="round" d="M184 290H316L300 424H200Z" />
        <rect x="52" y="426" width="396" height="74" rx="16" fill="var(--s4)" /><rect x="150" y="426" width="200" height="12" fill="var(--s12)" />
      </Focal>
      <Ground>
        {[0.08, 0.26, 0.44, 0.62, 0.8, 1].map((fill, i) => <Glass key={fill} x={140 + 173 * i} fill={fill} />)}
        <path fill="none" stroke="var(--s11)" strokeWidth="5" strokeLinecap="round" d="M1029 94C1021 82 1037 74 1029 60M1057 94C1049 82 1065 74 1057 60" />
        <path fill="var(--s2)" d="M0 204H1600V260H0Z" /><path fill="var(--s3)" d="M0 204H1600V211H0Z" /><path fill="var(--s1)" d="M0 186H1600V204H0Z" />
        {BEANS.map(([x, y, a]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
            <ellipse rx="13" ry="8.5" fill="var(--s5)" /><path fill="none" stroke="var(--s2)" strokeWidth="2" d="M-11 0C-4 -4 4 4 11 0" />
          </g>
        ))}
      </Ground>
    </>
  )
}

/** Affiche de 80 × 122 : une couleur, un dessin simple et deux lignes de texte. */
function Poster({ x, y, c, children }: { x: number; y: number; c: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="80" height="122" rx="5" fill={c} />
      {children}
      <path stroke="var(--s4)" strokeWidth="5" strokeLinecap="round" d="M14 100H52M14 111H38" opacity=".85" />
    </g>
  )
}

/** Dossiers vus de derrière, posés jusqu'au bas du dessin. */
function Seats({ from, step, top, chosen }: { from: number; step: number; top: number; chosen?: number }) {
  const w = step - 12
  return Array.from({ length: Math.ceil((1600 - from) / step) }, (_, i) => {
    const gold = i === chosen
    return (
      <g key={i} transform={`translate(${from + step * i} ${top})`}>
        <path fill={gold ? 'var(--s8)' : 'var(--s6)'} d={`M0 260V26Q0 0 26 0H${w - 26}Q${w} 0 ${w} 26V260Z`} />
        <path fill={gold ? 'var(--s13)' : 'var(--s7)'} d={`M12 260V34Q12 14 32 14H${w - 32}Q${w - 12} 14 ${w - 12} 34V260Z`} />
      </g>
    )
  })
}

/** Une salle de cinéma : l'écran montre les affiches du catalogue, le cœur marque le favori, et la place dorée est libre. */
function Cinema() {
  const [navy, blue, green, orange, gold, light] = ['var(--s5)', 'var(--s9)', 'var(--s10)', 'var(--s11)', 'var(--s8)', 'var(--s4)']
  return (
    <>
      <Focal>
        <g transform="translate(22 22) scale(.956)">
          <rect x="8" y="40" width="484" height="460" fill="var(--s1)" />
          <rect x="40" y="62" width="420" height="312" rx="8" fill={light} />
          <Poster x={66} y={86} c={blue}><circle cx="40" cy="44" r="18" fill={gold} /><ellipse cx="40" cy="44" rx="31" ry="8" fill="none" stroke={light} strokeWidth="4" transform="rotate(-18 40 44)" /></Poster>
          <Poster x={162} y={86} c={orange}><path fill={light} d="M8 82L34 38L48 60L56 48L72 82Z" /><circle cx="58" cy="28" r="9" fill={gold} /></Poster>
          <Poster x={258} y={86} c={navy}><circle cx="36" cy="42" r="17" fill="none" stroke={light} strokeWidth="6" /><path stroke={light} strokeWidth="8" strokeLinecap="round" d="M50 56L62 70" /></Poster>
          <Poster x={354} y={86} c={green}><path fill={light} d="M20 78V46L40 26L60 46V78Z" /><path fill={gold} d="M34 78V58H46V78Z" /></Poster>
          <Poster x={66} y={228} c={green}><path fill={light} d="M44 18L20 56H37L32 84L60 42H42Z" /></Poster>
          <Poster x={162} y={228} c={navy}><path fill={gold} d="M16 66V34L29 48L40 26L51 48L64 34V66Z" /><path stroke={gold} strokeWidth="6" strokeLinecap="round" d="M19 78H61" /></Poster>
          <rect x="251" y="221" width="94" height="136" rx="10" fill={gold} />
          <Poster x={258} y={228} c="var(--s2)"><path fill={light} d="M40 76C18 60 14 48 14 40C14 28 23 22 30 22C35 22 38 25 40 29C42 25 45 22 50 22C57 22 66 28 66 40C66 48 62 60 40 76Z" /></Poster>
          <Poster x={354} y={228} c={blue}><path fill={light} d="M22 82V44A18 18 0 0 1 58 44V82L49 74L40 82L31 74Z" /><circle cx="33" cy="46" r="4" fill={navy} /><circle cx="47" cy="46" r="4" fill={navy} /></Poster>
          <path fill="var(--s2)" d="M0 30H62C60 170 52 330 26 500H0ZM500 30H438C440 170 448 330 474 500H500Z" />
          <path fill="none" stroke="var(--s3)" strokeWidth="7" strokeLinecap="round" d="M18 70C18 220 14 360 8 480M42 70C40 220 34 340 20 470M482 70C482 220 486 360 492 480M458 70C460 220 466 340 480 470" />
          <path fill="var(--s2)" d="M0 14H500V52Q469 92 437.500 52Q406 92 375 52Q344 92 312.500 52Q281 92 250 52Q219 92 187.500 52Q156 92 125 52Q94 92 62.500 52Q31 92 0 52Z" />
          <path fill="var(--s3)" d="M0 14H500V28H0Z" />
        </g>
      </Focal>
      <Ground>
        <path fill="var(--s12)" d="M0 172H1600V260H0Z" />
        <g fill="var(--s14)" transform="translate(0 8)"><circle cx="558" cy="92" r="21" /><path d="M524 150C524 126 538 116 558 116C578 116 592 126 592 150Z" /><circle cx="652" cy="98" r="19" /><path d="M620 150C620 130 634 121 652 121C670 121 684 130 684 150Z" /></g>
        <g transform="translate(700 76) scale(.75)">
          <path fill={light} d="M4 26H60L52 92H12Z" /><path fill="var(--s2)" d="M14 26H24L26 92H19ZM40 26H50L45 92H38Z" />
          <g fill={gold}><circle cx="12" cy="22" r="10" /><circle cx="27" cy="14" r="12" /><circle cx="43" cy="16" r="11" /><circle cx="54" cy="24" r="8" /></g>
        </g>
        <Seats from={-34} step={92} top={138} />
        <Seats from={-70} step={136} top={192} chosen={7} />
      </Ground>
    </>
  )
}

/** Le dessin en haut de chaque étude de cas. Ses couleurs, claires et sombres, sont dans index.css. */
const art = { sahara: Sahara, pharmacy: Pharmacy, museum: Museum, space: Space, coffee: Coffee, cinema: Cinema }
export type SceneName = keyof typeof art

export function Scene({ name }: { name: SceneName }) {
  const Art = art[name]
  return <div aria-hidden="true"><Art /></div>
}
