import { CUTS, JACKETS, SHOES, TOP_KINDS } from './flats.js'

export const VIBES = {
  street: 'Streetwear', skate: 'Skate', minimal: 'Minimal', oldmoney: 'Old money', vintage: 'Vintage',
  workwear: 'Workwear', gorpcore: 'Gorpcore', y2k: 'Y2K', athleisure: 'Athleisure', romantic: 'Romantic',
  grunge: 'Grunge', casual: 'Casual',
}
export const SEASONS = { summer: 'Summer', fall: 'Fall', winter: 'Winter', spring: 'Spring' }
export const FITS = { oversized: 'Oversized', relaxed: 'Relaxed', fitted: 'Fitted' }

export function fresh() {
  return {
    tags: {},
    seen: {},
    picks: { pants: [], tops: [], jackets: [], shoes: [] },
    colors: {},
    swiped: [],
  }
}

const tagsOf = (o) => [
  ...o.vibes.map((v) => 'vibe:' + v),
  'fit:' + o.fit,
  ...(o.cut ? ['cut:' + o.cut] : []),
  'season:' + o.season,
]

// love = 2, like = 1, nope = -1
export function swipe(dna, outfit, verdict) {
  dna.swiped.push([outfit.id, verdict])
  outfit.vibes.forEach((v, i) => bump(dna, 'vibe:' + v, verdict * (i === 0 ? 1 : 0.6)))
  bump(dna, 'fit:' + outfit.fit, verdict * 0.8)
  if (outfit.cut) bump(dna, 'cut:' + outfit.cut, verdict * 0.8)
  bump(dna, 'season:' + outfit.season, verdict * 0.5)
  if (verdict > 0) for (const hex of outfit.colors) dna.colors[hex] = (dna.colors[hex] || 0) + verdict
}

function bump(dna, tag, by) {
  dna.tags[tag] = (dna.tags[tag] || 0) + by
  dna.seen[tag] = (dna.seen[tag] || 0) + 1
}

// the next card is the one that teaches us the most: tags we've barely seen count more,
// with a nudge toward what's been liked so the deck doesn't feel random
export function nextCard(dna, outfits, rnd = Math.random) {
  const done = new Set(dna.swiped.map(([id]) => id))
  let best = null, bs = -Infinity
  for (const o of outfits) {
    if (done.has(o.id)) continue
    const tags = tagsOf(o)
    let novelty = 0, liked = 0
    for (const t of tags) {
      novelty += 1 / Math.sqrt(1 + (dna.seen[t] || 0))
      liked += Math.max(0, dna.tags[t] || 0)
    }
    const s = novelty / tags.length + Math.min(1, liked / tags.length / 3) * 0.2 + rnd() * 0.25
    if (s > bs) { bs = s; best = o }
  }
  return best
}

export const PICKS = {
  pants: { name: 'Jeans and pants', items: CUTS },
  tops: { name: 'Tops', items: TOP_KINDS },
  jackets: { name: 'Jackets', items: JACKETS },
  shoes: { name: 'Shoes', items: SHOES },
}

export function pick(dna, group, key) {
  const list = dna.picks[group]
  const i = list.indexOf(key)
  if (i >= 0) list.splice(i, 1)
  else if (list.length < 2) list.push(key)
  else return false
  return true
}

function share(dna, prefix, names) {
  const raw = Object.keys(names).map((k) => [k, dna.tags[prefix + k] || 0])
  const pos = raw.map(([k, v]) => [k, Math.max(0, v)])
  const total = pos.reduce((t, [, v]) => t + v, 0)
  if (!total) return raw.sort((a, b) => b[1] - a[1]).map(([k]) => [k, 0])
  return pos.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v / total])
}

export function summary(dna) {
  const vibes = share(dna, 'vibe:', VIBES)
  const seasons = share(dna, 'season:', SEASONS)
  // what you picked outright beats what the swipes hinted at
  const cuts = Object.keys(CUTS)
    .map((k) => {
      const at = dna.picks.pants.indexOf(k)
      return [k, (at >= 0 ? 100 - at * 10 : 0) + (dna.tags['cut:' + k] || 0)]
    })
    .sort((a, b) => b[1] - a[1])
  const fitSwipe = share(dna, 'fit:', FITS)
  const fit = fitSwipe[0]?.[0] || 'relaxed'
  const colors = Object.entries(dna.colors).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([hex]) => hex)
  return { vibes, seasons, cuts, fit, colors, picks: dna.picks }
}

// "baggy streetwear, fall" style label for the result card
export function title(sum) {
  const cut = CUTS[sum.cuts[0][0]].name
  const vibe = sum.vibes[0] ? VIBES[sum.vibes[0][0]] : 'Casual'
  const second = sum.vibes[1] && sum.vibes[1][1] > 0.2 ? ` × ${VIBES[sum.vibes[1][0]]}` : ''
  return `${cut} ${vibe}${second}`
}

// the searches that find niche creators better than any list could
export function queries(sum, dresses) {
  const who = dresses === 'men' ? ' men' : dresses === 'women' ? ' women' : ''
  const cut = CUTS[sum.cuts[0][0]].name.toLowerCase().replace('-leg', ' leg')
  const vibe = sum.vibes[0] ? VIBES[sum.vibes[0][0]].toLowerCase() : 'casual'
  const season = sum.seasons[0] ? SEASONS[sum.seasons[0][0]].toLowerCase() : ''
  const fit = sum.fit === 'oversized' ? 'oversized' : sum.fit === 'fitted' ? 'fitted' : 'relaxed'
  const top = sum.picks.tops[0] ? TOP_KINDS[sum.picks.tops[0]].name.toLowerCase() : null
  const jacket = sum.picks.jackets[0] ? JACKETS[sum.picks.jackets[0]].name.toLowerCase() : null
  const shoe = sum.picks.shoes[0] ? SHOES[sum.picks.shoes[0]].name.toLowerCase() : null
  return [
    `${cut} jeans ${vibe} outfits${who}`,
    `${season} ${vibe} outfits${who}`.trim(),
    `${fit} ${vibe} fits${who}`,
    top && `${top} ${cut} jeans outfit${who}`,
    jacket && `how to style a ${jacket}${who}`,
    shoe && `${shoe} outfit ideas${who}`,
  ].filter(Boolean)
}
