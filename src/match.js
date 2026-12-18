import { colors, creators, styles } from './data.js'

const RANK = [1, 0.75, 0.55]

export function hexToLab(hex) {
  const n = parseInt(hex.slice(1), 16)
  const lin = (c) => {
    c /= 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const r = lin(n >> 16), g = lin((n >> 8) & 255), b = lin(n & 255)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

export const labDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

export function nearestColor(lab) {
  let best = colors[0], bd = Infinity
  for (const c of colors) {
    const d = labDist(lab, hexToLab(c[1]))
    if (d < bd) { bd = d; best = c }
  }
  return best
}

function styleVector(list, weights) {
  const v = {}
  list.forEach((s, i) => { v[s] = weights ? weights[i] ?? 0.5 : 1 })
  return v
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0
  for (const k in a) { na += a[k] ** 2; if (b[k]) dot += a[k] * b[k] }
  for (const k in b) nb += b[k] ** 2
  return na && nb ? dot / Math.sqrt(na * nb) : 0
}

// how well the user's colors sit inside a creator's palette. 0.12 in oklab is roughly "same family"
function paletteFit(userHexes, creatorHexes) {
  if (!userHexes.length) return null
  const theirs = creatorHexes.map(hexToLab)
  let total = 0
  for (const hex of userHexes) {
    const lab = hexToLab(hex)
    const d = Math.min(...theirs.map((t) => labDist(lab, t)))
    total += Math.exp(-d / 0.12)
  }
  return total / userHexes.length
}

export function rank(profile) {
  const mine = styleVector(profile.styles)
  return creators
    .map((c) => {
      const style = cosine(mine, styleVector(c.styles, RANK))
      const palette = paletteFit(profile.colors, [...new Set(c.styles.flatMap((s) => styles[s].palette))])
      let score = palette === null ? style : style * 0.75 + palette * 0.25
      if (profile.dresses !== 'all' && c.dresses !== 'all' && c.dresses !== profile.dresses) score *= 0.55
      const shared = c.styles.filter((s) => profile.styles.includes(s))
      return { ...c, score, shared }
    })
    .filter((c) => c.shared.length)
    .sort((a, b) => b.score - a.score)
}
