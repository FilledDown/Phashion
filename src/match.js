import { CUTS } from './flats.js'
import { VIBES } from './dna.js'

export const TIERS = ['', '$', '$$', '$$$', '$$$$']
export const TIER_NOTE = ['', 'under $60', '$60 to $150', '$150 to $400', '$400 and up']

function vibeVector(sum) {
  const v = {}
  for (const [k, p] of sum.vibes) v[k] = p
  return v
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0
  for (const k in a) { na += a[k] ** 2; if (b[k]) dot += a[k] * b[k] }
  for (const k in b) nb += b[k] ** 2
  return na && nb ? dot / Math.sqrt(na * nb) : 0
}

const listVector = (list) => Object.fromEntries(list.map((k, i) => [k, [1, 0.7, 0.5][i] ?? 0.4]))

const dressFit = (mine, theirs) => (!theirs || theirs === 'all' || mine === 'all' || mine === theirs ? 1 : 0.4)

export function rankCreators(sum, dresses, creators) {
  const mine = vibeVector(sum)
  return creators
    .map((c) => {
      const score = cosine(mine, listVector(c.vibes)) * dressFit(dresses, c.dresses) * (c.niche ? 1.3 : 1)
      const shared = c.vibes.filter((v) => mine[v])
      return { ...c, score, shared }
    })
    .filter((c) => c.shared.length)
    .sort((a, b) => b.score - a.score)
}

export function rankBrands(sum, dresses, budget, brands) {
  const mine = vibeVector(sum)
  const cuts = sum.cuts.slice(0, 2).map(([k]) => k)
  return brands
    .filter((b) => b.tier <= budget)
    .map((b) => {
      const vibe = cosine(mine, listVector(b.vibes))
      const cutHit = b.fits.find((f) => cuts.includes(f))
      const fitHit = b.fits.includes(sum.fit)
      // brands right at the budget are usually the upgrade people are after, so they get a small push
      const tier = 1 - (budget - b.tier) * 0.12
      // fit only counts once the brand is in the right world at all, otherwise every baggy brand floats up
      // small labels are the point of this, so they win ties against the mall brands
      const score = vibe > 0 ? (vibe * 0.65 + (cutHit ? 0.2 : 0) + (fitHit ? 0.1 : 0)) * tier * dressFit(dresses, b.dresses) * (b.niche ? 1.25 : 1) : 0
      const why = []
      if (cutHit) why.push(`${CUTS[cutHit].name.toLowerCase()} ${cutHit === 'wide' ? 'pants' : 'jeans'}`)
      if (fitHit && !cutHit) why.push(`${sum.fit} fits`)
      const sharedVibes = b.vibes.filter((v) => mine[v]).map((v) => VIBES[v])
      if (sharedVibes.length) why.push(sharedVibes.join(' + ').toLowerCase())
      return { ...b, score, why }
    })
    .filter((b) => b.score > 0.15)
    .sort((a, b) => b.score - a.score)
}

// tiktoks that look like the answers: same aesthetics, cut and fit, minus the ones they already passed on
export function rankVideos(sum, dresses, outfits, swiped = []) {
  const mine = vibeVector(sum)
  const nope = new Set(swiped.filter(([, v]) => v < 0).map(([id]) => id))
  const cuts = sum.cuts.filter(([, s]) => s > 0).slice(0, 2).map(([k]) => k)
  return outfits
    .filter((o) => o.tiktok && !nope.has(o.id) && (dresses === 'all' || o.dresses === dresses || o.dresses === 'all'))
    .map((o) => ({ ...o, score: cosine(mine, listVector(o.vibes)) + (cuts.includes(o.cut) ? 0.25 : 0) + (o.fit === sum.fit ? 0.1 : 0) }))
    .filter((o) => o.score > 0.1)
    .sort((a, b) => b.score - a.score)
    .filter((o, i, all) => all.slice(0, i).filter((x) => x.by === o.by).length < 2) // two per creator, so it isn't one person's feed
}

export const searchLinks = {
  tiktok: (q) => `https://www.tiktok.com/search?q=${encodeURIComponent(q)}`,
  pinterest: (q) => `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`,
  youtube: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
  instagram: (q) => `https://www.instagram.com/explore/tags/${q.replace(/[^a-z]/gi, '').toLowerCase()}/`,
}
