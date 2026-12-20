// tech-pack style flat drawings, built from measurements so every cut is drawn the same way.
// widths are per leg, in a 200 x 320 box

export const CUTS = {
  skinny: { name: 'Skinny', thigh: 44, knee: 28, hem: 22, out: 0 },
  slim: { name: 'Slim', thigh: 46, knee: 34, hem: 30, out: 0 },
  straight: { name: 'Straight', thigh: 48, knee: 42, hem: 42, out: 0 },
  bootcut: { name: 'Bootcut', thigh: 46, knee: 36, hem: 54, out: 4 },
  wide: { name: 'Wide-leg', thigh: 50, knee: 58, hem: 72, out: 8 },
  baggy: { name: 'Baggy', thigh: 62, knee: 66, hem: 62, out: 4, stack: true },
}

export const TOPS = {
  fitted: { name: 'Fitted', body: 74, shoulder: 0, sleeve: 34, sleeveW: 26, length: 150 },
  regular: { name: 'Regular', body: 86, shoulder: 6, sleeve: 40, sleeveW: 32, length: 156 },
  oversized: { name: 'Oversized', body: 112, shoulder: 22, sleeve: 50, sleeveW: 42, length: 168 },
  boxy: { name: 'Boxy crop', body: 108, shoulder: 18, sleeve: 42, sleeveW: 40, length: 120 },
}

const f = (n) => n.toFixed(1)

export function jeans(cut) {
  const c = CUTS[cut]
  const top = 24, band = 14, crotch = 104, knee = 196, hem = 300
  const gap = 3
  const half = (side) => {
    const m = (x) => (side < 0 ? x : 200 - x)
    const thighOut = 100 - gap - c.thigh
    const kneeC = 100 - gap - c.thigh / 2 - c.out * 0.4
    const hemC = 100 - gap - c.thigh / 2 - c.out
    const hipOut = 100 - gap - Math.max(c.thigh, 47) - 2
    const leg = [
      `M${f(m(hipOut))},${top + band}`,
      `C${f(m(hipOut - 2))},${top + 50} ${f(m(thighOut))},${crotch - 20} ${f(m(thighOut))},${crotch}`,
      `C${f(m(thighOut + 2))},${crotch + 40} ${f(m(kneeC - c.knee / 2))},${knee - 30} ${f(m(kneeC - c.knee / 2))},${knee}`,
      `L${f(m(hemC - c.hem / 2))},${hem}`,
      `L${f(m(hemC + c.hem / 2))},${hem}`,
      `L${f(m(kneeC + c.knee / 2))},${knee}`,
      `C${f(m(kneeC + c.knee / 2))},${knee - 40} ${f(m(100 - gap))},${crotch + 30} ${f(m(100 - gap))},${crotch}`,
    ].join(' ')
    const stack = c.stack ? [0, 1, 2].map((i) => {
      const y = hem - 14 - i * 16
      return `<path class="detail" d="M${f(m(hemC - c.hem / 2 + 2))},${y} q${side < 0 ? 12 : -12},5 ${side < 0 ? 24 : -24},-1" />`
    }).join('') : ''
    return `<path class="line" d="${leg}" /><path class="detail" d="M${f(m(hemC - c.hem / 2 + 2))},${hem - 8} L${f(m(hemC + c.hem / 2 - 2))},${hem - 8}" />${stack}`
  }
  const waistL = 100 - gap - Math.max(c.thigh, 47) - 2
  return `<svg viewBox="0 0 200 320" class="flat" aria-hidden="true">
    <path class="line" d="M${f(waistL)},${top} L${f(200 - waistL)},${top} L${f(200 - waistL)},${top + band} L${f(waistL)},${top + band} Z" />
    <path class="seat" d="M${f(waistL)},${top + band} L${f(200 - waistL)},${top + band} L${100 + gap},${crotch} L${100 - gap},${crotch} Z" />
    ${half(-1)}${half(1)}
    <path class="line" d="M${100 - gap},${top + band} C${100 - gap},${crotch - 20} ${100 + gap},${crotch - 20} ${100 + gap},${crotch} M${100 - gap},${crotch} L${100 - gap},${top + band}" />
    <path class="detail" d="M108,${top + band} L108,${top + band + 46} Q108,${top + band + 56} 100,${top + band + 60}" />
    <path class="detail" d="M${f(waistL + 6)},${top + band} Q${f(waistL + 26)},${top + band + 4} ${f(waistL + 30)},${top + band + 26}" />
    <path class="detail" d="M${f(200 - waistL - 6)},${top + band} Q${f(200 - waistL - 26)},${top + band + 4} ${f(200 - waistL - 30)},${top + band + 26}" />
    <circle class="detail" cx="100" cy="${top + 7}" r="2.4" />
  </svg>`
}

export function tee(fit) {
  const t = TOPS[fit]
  const cx = 100, top = 40, neck = 22
  const half = t.body / 2
  const sh = half + t.shoulder * 0.4
  const dropY = top + 10 + t.shoulder
  const armpit = dropY + t.sleeveW
  const bottom = top + t.length
  const sleeveEndX = sh + t.sleeve
  const sleeveEndY = dropY + t.sleeve * 0.55
  const p = (dx, y) => `${f(cx + dx)},${f(y)}`
  const q = (dx, y) => `${f(cx - dx)},${f(y)}`
  const d = [
    `M${p(-neck, top)}`,
    `Q${p(0, top + 16)} ${p(neck, top)}`,
    `L${p(sh, top + 8)}`,
    `L${p(sleeveEndX, sleeveEndY)}`,
    `L${p(sleeveEndX - 14, sleeveEndY + t.sleeveW * 0.7)}`,
    `L${p(half, armpit)}`,
    `L${p(half, bottom)}`,
    `L${q(half, bottom)}`,
    `L${q(half, armpit)}`,
    `L${q(sleeveEndX - 14, sleeveEndY + t.sleeveW * 0.7)}`,
    `L${q(sleeveEndX, sleeveEndY)}`,
    `L${q(sh, top + 8)}`,
    'Z',
  ].join(' ')
  return `<svg viewBox="0 0 200 240" class="flat" aria-hidden="true">
    <path class="line" d="${d}" />
    <path class="detail" d="M${p(-neck + 4, top + 2)} Q${p(0, top + 22)} ${p(neck - 4, top + 2)}" />
    <path class="detail" d="M${p(-half + 4, bottom - 8)} L${p(half - 4, bottom - 8)}" />
    <path class="detail" d="M${p(sh, top + 8)} L${p(half, armpit)} M${q(sh, top + 8)} L${q(half, armpit)}" />
  </svg>`
}

export const TOP_KINDS = {
  tee: { name: 'Tee', sleeve: 'short' },
  longsleeve: { name: 'Long sleeve', sleeve: 'long', cuff: true },
  button: { name: 'Button-up', sleeve: 'long', cuff: true, collar: 'shirt', buttons: 6 },
  henley: { name: 'Henley', sleeve: 'long', cuff: true, buttons: 3, placket: 46 },
  polo: { name: 'Polo', sleeve: 'short', collar: 'polo', buttons: 2, placket: 34 },
  hoodie: { name: 'Hoodie', sleeve: 'long', cuff: true, rib: true, hood: true, pouch: true, roomy: true },
  sweater: { name: 'Sweater', sleeve: 'long', cuff: true, rib: true, roomy: true },
  babytee: { name: 'Baby tee', sleeve: 'short', crop: true, slim: true },
  cami: { name: 'Cami', sleeve: 'none', slim: true },
  blouse: { name: 'Blouse', sleeve: 'long', cuff: true, collar: 'shirt', buttons: 5, slim: true },
  corset: { name: 'Corset top', sleeve: 'none', slim: true, crop: true, lace: true },
}

export const SKIRTS = {
  mini: { name: 'Mini skirt', len: 70, flare: 14 },
  midi: { name: 'Midi skirt', len: 128, flare: 22 },
  maxi: { name: 'Maxi skirt', len: 184, flare: 30 },
}

export const JACKETS = {
  denim: { name: 'Denim jacket', collar: 'shirt', buttons: 5, pockets: 'flap', band: true },
  bomber: { name: 'Bomber', rib: true, zip: true, roomy: true },
  puffer: { name: 'Puffer', quilt: true, zip: true, roomy: true, high: true },
  leather: { name: 'Leather jacket', lapel: true, asym: true, band: true },
  overcoat: { name: 'Overcoat', lapel: true, buttons: 3, long: true },
  chore: { name: 'Chore coat', collar: 'shirt', buttons: 5, pockets: 'patch' },
}

export const SHOES = {
  chunky: { name: 'Chunky sneakers' },
  lowtop: { name: 'Low-top sneakers' },
  skate: { name: 'Skate shoes' },
  boots: { name: 'Boots' },
  loafers: { name: 'Loafers' },
  trail: { name: 'Trail runners' },
  ballet: { name: 'Ballet flats' },
  heels: { name: 'Heels' },
}

// one body for tops and jackets: a front view with either short or long sleeves
function body(o) {
  const cx = 100, top = 36
  const sleeveless = o.sleeve === 'none'
  const half = o.roomy ? 52 : o.slim ? 38 : 44
  const len = o.long ? 196 : o.crop ? 100 : o.roomy ? 150 : 144
  const bottom = top + len
  const neck = o.high ? 26 : sleeveless ? 26 : 20
  const sh = sleeveless ? neck + 7 : half + 6
  const armpit = top + (sleeveless ? 34 : 46)
  const p = (dx, y) => `${f(cx + dx)},${f(y)}`
  const q = (dx, y) => `${f(cx - dx)},${f(y)}`
  const long = !sleeveless && o.sleeve !== 'short'
  const sleeve = sleeveless
    ? { out: [sh, top + 8], in: [half, armpit] }
    : long
    ? { out: [half + 30, top + 140], in: [half + 12, top + 142] }
    : { out: [half + 34, top + 54], in: [half + 22, top + 66] }
  const outline = [
    `M${q(neck, top)}`,
    o.high ? `L${q(neck, top - 14)} L${p(neck, top - 14)} L${p(neck, top)}` : `Q${p(0, top + 14)} ${p(neck, top)}`,
    `L${p(sh, top + 8)}`,
    `L${p(...sleeve.out)}`,
    `L${p(...sleeve.in)}`,
    `L${p(half, armpit)}`,
    `L${p(half, bottom)}`,
    `L${q(half, bottom)}`,
    `L${q(half, armpit)}`,
    `L${q(...sleeve.in)}`,
    `L${q(...sleeve.out)}`,
    `L${q(sh, top + 8)}`,
    'Z',
  ].join(' ')

  const d = []
  const detail = (path) => d.push(`<path class="detail" d="${path}" />`)
  const dot = (x, y) => d.push(`<circle class="detail" cx="${f(x)}" cy="${f(y)}" r="2" />`)

  if (!sleeveless) detail(`M${p(sh, top + 8)} L${p(half, armpit)} M${q(sh, top + 8)} L${q(half, armpit)}`)
  if (o.lace) for (let y = top + 24; y < bottom - 8; y += 12) detail(`M${q(6, y)} L${p(6, y + 8)} M${p(6, y)} L${q(6, y + 8)}`)
  if (long && (o.cuff || o.rib)) {
    detail(`M${p(sleeve.out[0] - 1, sleeve.out[1] - 10)} L${p(sleeve.in[0] + 1, sleeve.in[1] - 10)}`)
    detail(`M${q(sleeve.out[0] - 1, sleeve.out[1] - 10)} L${q(sleeve.in[0] + 1, sleeve.in[1] - 10)}`)
  }
  detail(`M${q(half - 3, bottom - (o.rib ? 14 : 8))} L${p(half - 3, bottom - (o.rib ? 14 : 8))}`)
  if (o.collar === 'shirt') {
    d.push(`<path class="line" d="M${q(neck, top)} L${q(4, top + 26)} L${q(neck + 10, top + 20)} Z M${p(neck, top)} L${p(4, top + 26)} L${p(neck + 10, top + 20)} Z" />`)
  }
  if (o.collar === 'polo') {
    d.push(`<path class="line" d="M${q(neck, top)} L${q(2, top + 20)} L${q(neck + 8, top + 18)} Z M${p(neck, top)} L${p(2, top + 20)} L${p(neck + 8, top + 18)} Z" />`)
  }
  if (o.hood) {
    d.push(`<path class="line" d="M${q(neck, top)} C${q(neck + 4, top - 30)} ${p(neck + 4, top - 30)} ${p(neck, top)} Q${p(0, top + 16)} ${q(neck, top)} Z" />`)
    detail(`M${q(6, top + 14)} L${q(8, top + 50)} M${p(6, top + 14)} L${p(8, top + 50)}`)
  }
  if (o.pouch) detail(`M${q(30, bottom - 62)} L${p(30, bottom - 62)} L${p(38, bottom - 18)} L${q(38, bottom - 18)} Z`)
  if (o.rib && !o.hood) detail(`M${q(neck - 2, top + 4)} Q${p(0, top + 22)} ${p(neck - 2, top + 4)}`)
  if (o.zip || o.buttons || o.lapel) {
    if (o.asym) detail(`M${q(6, top + 6)} L${p(18, top + 70)} L${p(18, bottom)}`)
    else d.push(`<path class="line" d="M${p(0, top + (o.collar ? 26 : 12))} L${p(0, bottom)}" />`)
  }
  if (o.placket) {
    detail(`M${q(4, top + 12)} L${q(4, top + o.placket)} L${p(4, top + o.placket)} L${p(4, top + 12)}`)
    for (let i = 0; i < o.buttons; i++) dot(cx, top + 18 + i * ((o.placket - 18) / Math.max(1, o.buttons - 1)))
  } else if (o.buttons) {
    const from = top + (o.lapel ? 70 : 32), to = bottom - (o.band ? 26 : 16)
    for (let i = 0; i < o.buttons; i++) dot(cx + (o.lapel ? 8 : 4), from + (i * (to - from)) / Math.max(1, o.buttons - 1))
  }
  if (o.zip) detail(`M${p(3, top + 4)} L${p(3, bottom - 4)}`)
  if (o.lapel) {
    d.push(`<path class="line" d="M${q(neck, top)} L${q(4, top + 64)} L${q(neck + 14, top + 26)} Z M${p(neck, top)} L${p(4, top + 64)} L${p(neck + 14, top + 26)} Z" />`)
  }
  if (o.pockets === 'flap') {
    for (const s of [-1, 1]) d.push(`<path class="detail" d="M${f(cx + s * 14)},${top + 40} h${s * 22} v12 h${-s * 22} Z" />`)
  }
  if (o.pockets === 'patch') {
    for (const s of [-1, 1]) d.push(`<path class="detail" d="M${f(cx + s * 12)},${bottom - 56} h${s * 26} v32 h${-s * 26} Z" />`)
    d.push(`<path class="detail" d="M${f(cx - 36)},${top + 40} h20 v20 h-20 Z" />`)
  }
  if (o.band) detail(`M${q(half - 2, bottom - 18)} L${p(half - 2, bottom - 18)}`)
  if (o.quilt) for (let y = top + 30; y < bottom - 10; y += 22) detail(`M${q(half - 2, y)} Q${p(0, y + 6)} ${p(half - 2, y)}`)

  return `<svg viewBox="0 0 200 ${o.long ? 250 : 220}" class="flat" aria-hidden="true"><path class="line" d="${outline}" />${d.join('')}</svg>`
}

export const topFlat = (k) => body(TOP_KINDS[k])

export function skirtFlat(k) {
  const { len, flare } = SKIRTS[k]
  const l = 60, r = 140, waist = 34, hem = waist + len
  return `<svg viewBox="0 0 200 ${hem + 20}" class="flat" aria-hidden="true">
    <path class="line" d="M${l},20 L${r},20 L${r},${waist} L${l},${waist} Z" />
    <path class="line" d="M${l},${waist} L${r},${waist} L${r + flare},${hem} L${l - flare},${hem} Z" />
    <path class="detail" d="M${l - flare + 4},${hem - 8} L${r + flare - 4},${hem - 8} M100,${waist} L100,${waist + Math.min(40, len / 2)}" />
  </svg>`
}
export const jacketFlat = (k) => body({ sleeve: 'long', cuff: true, ...JACKETS[k] })

// side view, toe pointing right
export function shoeFlat(k) {
  const sole = {
    chunky: 'M18,92 C18,78 40,76 60,78 L172,80 C196,80 206,88 204,96 L204,104 C200,112 188,112 176,112 L30,112 C20,112 16,104 18,92 Z',
    lowtop: 'M22,96 L196,96 C202,96 204,100 202,104 L200,108 L24,108 C20,108 18,100 22,96 Z',
    skate: 'M20,92 L198,92 C204,92 206,98 204,104 L202,110 L22,110 C16,110 14,96 20,92 Z',
    boots: 'M40,98 L188,98 C196,98 200,104 198,110 L196,116 L44,116 C38,116 36,104 40,98 Z',
    loafers: 'M30,98 L184,96 C194,96 198,100 194,104 L60,106 L60,110 L34,110 C28,110 26,100 30,98 Z',
    trail: 'M20,94 C40,88 80,90 120,92 C160,90 190,86 202,94 C206,100 200,110 190,110 L28,110 C16,110 14,100 20,94 Z',
    ballet: 'M30,104 C60,106 150,106 190,102 C198,100 198,108 190,110 L34,110 C26,110 26,104 30,104 Z',
    heels: 'M150,104 L200,100 C204,100 204,106 200,108 L152,110 Z M40,72 L52,72 L50,112 L42,112 Z',
  }[k]
  const upper = {
    chunky: 'M24,80 C24,50 44,40 70,42 L96,44 C110,46 124,56 140,62 C170,66 196,70 198,80 Z',
    lowtop: 'M26,96 C26,70 40,58 64,58 L92,60 C108,62 124,74 146,80 C178,84 198,88 196,96 Z',
    skate: 'M24,92 C22,62 36,48 64,48 L96,50 C112,54 126,66 148,72 C182,76 202,82 198,92 Z',
    boots: 'M44,98 L44,26 C44,20 50,18 56,18 L96,18 C102,18 104,22 104,28 L104,62 C124,66 168,72 190,84 C196,88 196,96 190,98 Z',
    loafers: 'M32,98 C32,80 46,74 70,74 L120,76 C150,78 176,84 186,92 L186,96 Z',
    trail: 'M24,94 C24,64 42,52 68,52 L98,54 C116,58 130,70 154,76 C184,80 202,86 200,94 Z',
    ballet: 'M32,104 C34,88 52,84 80,84 L150,86 C176,88 192,96 190,102 Z',
    heels: 'M40,72 C44,58 60,54 76,58 C110,68 150,90 200,100 L150,104 C120,96 90,86 60,76 Z',
  }[k]
  const extra = {
    chunky: 'M60,46 L100,78 M110,56 C120,64 128,72 130,80 M40,72 C70,66 120,70 168,76',
    lowtop: 'M74,60 L86,82 M88,62 L100,84 M102,66 L112,86 M40,84 C70,80 120,84 170,90',
    skate: 'M70,52 L80,74 M84,54 L94,78 M98,58 L108,80 M36,80 C60,64 96,78 122,72 C140,70 150,78 160,84',
    boots: 'M44,40 L104,40 M60,22 L60,40 M74,22 L74,40 M88,22 L88,40 M44,108 L196,108',
    loafers: 'M96,80 C110,82 128,82 140,80 M100,84 L136,84',
    trail: 'M76,54 L90,76 M90,58 L104,80 M30,86 L60,78 L80,86 L110,80 L130,88 M24,102 L200,102',
    ballet: 'M70,86 C90,92 120,92 140,88 M96,88 C100,95 108,95 112,88',
    heels: 'M62,64 C82,72 112,82 142,94',
  }[k]
  return `<svg viewBox="0 0 220 130" class="flat shoe" aria-hidden="true">
    <path class="line" d="${upper}" /><path class="line" d="${sole}" /><path class="detail" d="${extra}" />
  </svg>`
}
