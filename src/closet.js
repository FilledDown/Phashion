// your clothes, kept in this browser only. each item is a photo, a category, an optional type
// and the color we read off the photo

const DB = 'phashion-closet'

function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('items', { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function tx(mode, fn) {
  const d = await db()
  return new Promise((resolve, reject) => {
    const t = d.transaction('items', mode)
    const req = fn(t.objectStore('items'))
    t.oncomplete = () => resolve(req?.result)
    t.onerror = () => reject(t.error)
  })
}

export const allItems = () => tx('readonly', (s) => s.getAll())
export const saveItem = (item) => tx('readwrite', (s) => s.put(item))
export const removeItem = (id) => tx('readwrite', (s) => s.delete(id))

export function toLab([r, g, b]) {
  const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  r = lin(r); g = lin(g); b = lin(b)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const hex = ([r, g, b]) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)

// the item is usually in the middle of the photo and the floor or wall is around the edge, so the
// edge color is treated as background and the biggest cluster that isn't it wins
export async function readColor(file) {
  const bitmap = await createImageBitmap(file)
  const s = Math.min(1, 64 / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * s)), h = Math.max(1, Math.round(bitmap.height * s))
  const ctx = new OffscreenCanvas(w, h).getContext('2d')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const px = ctx.getImageData(0, 0, w, h).data
  const at = (x, y) => { const i = (y * w + x) * 4; return [px[i], px[i + 1], px[i + 2]] }

  const edge = [0, 0, 0]
  let n = 0
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const c = at(x, y); edge[0] += c[0]; edge[1] += c[1]; edge[2] += c[2]; n++ }
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const c = at(x, y); edge[0] += c[0]; edge[1] += c[1]; edge[2] += c[2]; n++ }
  const bg = toLab(edge.map((v) => v / n))

  const pts = []
  for (let y = Math.floor(h * 0.2); y < h * 0.8; y++) for (let x = Math.floor(w * 0.2); x < w * 0.8; x++) pts.push([at(x, y), toLab(at(x, y))])

  const centers = [pts[0][1], pts[Math.floor(pts.length / 2)][1], pts[pts.length - 1][1]]
  let groups = []
  for (let it = 0; it < 12; it++) {
    groups = centers.map(() => [])
    for (const p of pts) {
      let best = 0
      for (let j = 1; j < centers.length; j++) if (dist(p[1], centers[j]) < dist(p[1], centers[best])) best = j
      groups[best].push(p)
    }
    groups.forEach((g, j) => { if (g.length) centers[j] = [0, 1, 2].map((a) => g.reduce((t, p) => t + p[1][a], 0) / g.length) })
  }
  const ranked = groups
    .map((g, j) => ({ g, lab: centers[j], away: dist(centers[j], bg) }))
    .filter((c) => c.g.length)
    .sort((a, b) => (b.away > 0.08) - (a.away > 0.08) || b.g.length - a.g.length)
  const g = ranked[0].g
  const rgb = [0, 1, 2].map((a) => Math.round(g.reduce((t, p) => t + p[0][a], 0) / g.length))
  return { hex: hex(rgb), lab: toLab(rgb) }
}

const chroma = (lab) => Math.hypot(lab[1], lab[2])
const hue = (lab) => (Math.atan2(lab[2], lab[1]) * 180) / Math.PI

// 1 is "these always work", 0 is "please don't"
export function harmony(a, b) {
  const na = chroma(a) < 0.045, nb = chroma(b) < 0.045
  let score
  if (na && nb) score = 0.85
  else if (na || nb) score = 0.92
  else {
    let d = Math.abs(hue(a) - hue(b))
    if (d > 180) d = 360 - d
    score = d < 30 ? 0.82 : d > 150 ? 0.7 : d < 60 ? 0.55 : 0.35
  }
  if (Math.abs(a[0] - b[0]) > 0.15) score += 0.08
  return Math.min(1, score)
}

// every top + bottom (+ outer layer, + shoes when you have them), scored on how the colors sit
// together, how much the pieces match what you picked, and the colors you liked while swiping
export function buildOutfits(items, prefs = {}, liked = [], limit = 6) {
  const by = (c) => items.filter((i) => i.cat === c)
  const tops = by('tops'), bottoms = [...by('pants'), ...by('skirts')], jackets = [null, ...by('jackets')], shoes = by('shoes')
  const likedLab = liked.map((h) => toLab([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))))
  const likes = (it) => (it.type && prefs[it.cat]?.includes(it.type) ? 0.12 : 0)
  const near = (it) => (likedLab.length && Math.min(...likedLab.map((l) => dist(l, it.lab))) < 0.12 ? 0.06 : 0)

  const out = []
  for (const t of tops) for (const b of bottoms) for (const j of jackets) {
    const pieces = [t, b, j].filter(Boolean)
    let score = harmony(t.lab, b.lab)
    if (j) score = (score + harmony(j.lab, t.lab) * 0.6 + harmony(j.lab, b.lab) * 0.4) / 2
    const shoe = shoes.map((s) => [s, pieces.reduce((acc, p) => acc + harmony(s.lab, p.lab), 0) / pieces.length]).sort((x, y) => y[1] - x[1])[0]
    if (shoe) { pieces.push(shoe[0]); score = score * 0.8 + shoe[1] * 0.2 }
    for (const p of pieces) score += likes(p) + near(p)
    out.push({ pieces, score })
  }
  out.sort((a, b) => b.score - a.score)
  // don't show six outfits that are all the same shirt
  const used = new Map()
  return out.filter((o) => {
    const k = o.pieces[0].id
    used.set(k, (used.get(k) || 0) + 1)
    return used.get(k) <= 2
  }).slice(0, limit)
}
