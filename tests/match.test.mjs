import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { CUTS, JACKETS, SHOES, TOP_KINDS, jacketFlat, jeans, shoeFlat, topFlat } from '../src/flats.js'
import { VIBES, fresh, nextCard, pick, queries, summary, swipe, title } from '../src/dna.js'
import { buildOutfits, harmony, toLab } from '../src/closet.js'
import { rankBrands, rankCreators } from '../src/match.js'

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url)))
const outfits = load('outfits.json'), brands = load('brands.json'), creators = load('creators.json')

const baggyStreet = { id: 'a', vibes: ['street', 'skate'], fit: 'oversized', cut: 'baggy', season: 'fall', colors: ['#111111'] }
const slimPrep = { id: 'b', vibes: ['oldmoney'], fit: 'fitted', cut: 'slim', season: 'spring', colors: ['#1F2A44'] }

test('data files only use known tags', () => {
  for (const o of outfits) {
    assert.ok(o.vibes.every((v) => VIBES[v]), o.id)
    assert.ok(o.cut === null || CUTS[o.cut], o.id)
  }
  for (const b of brands) assert.ok(b.tier >= 1 && b.tier <= 4 && b.url.startsWith('https://'), b.name)
  for (const c of creators) assert.ok(Object.values(c.links).every((u) => u.startsWith('https://')), c.name)
})

test('swipes move the style toward what you like', () => {
  const dna = fresh()
  for (let i = 0; i < 3; i++) swipe(dna, { ...baggyStreet, id: 'a' + i }, 1)
  swipe(dna, slimPrep, -1)
  const sum = summary(dna)
  assert.equal(sum.vibes[0][0], 'street')
  assert.equal(sum.cuts[0][0], 'baggy')
  assert.ok(!sum.vibes.some(([k]) => k === 'oldmoney'))
  assert.match(title(sum), /^Baggy Streetwear/)
})

test('next card goes after what it knows least about', () => {
  const dna = fresh()
  for (let i = 0; i < 4; i++) swipe(dna, { ...baggyStreet, id: 's' + i }, 1)
  const pick = nextCard(dna, [{ ...baggyStreet, id: 'same' }, { ...slimPrep, id: 'new' }], () => 0)
  assert.equal(pick.id, 'new')
})

test('wardrobe picks: two per row, and a picked cut beats swipe hints', () => {
  const dna = fresh()
  for (let i = 0; i < 3; i++) swipe(dna, { ...baggyStreet, id: 'p' + i }, 1)
  assert.ok(pick(dna, 'pants', 'bootcut'))
  assert.ok(pick(dna, 'pants', 'wide'))
  assert.equal(pick(dna, 'pants', 'slim'), false)
  assert.equal(summary(dna).cuts[0][0], 'bootcut')
  pick(dna, 'pants', 'bootcut')
  assert.deepEqual(dna.picks.pants, ['wide'])
  pick(dna, 'tops', 'henley')
  pick(dna, 'shoes', 'boots')
  const qs = queries(summary(dna), 'men')
  assert.ok(qs.some((q) => q.includes('henley')) && qs.some((q) => q.includes('boots')))
})

test('color harmony: neutrals go with anything, clashing hues score low', () => {
  const navy = toLab([31, 42, 68]), white = toLab([244, 244, 242]), red = toLab([214, 46, 46]), rust = toLab([181, 80, 42]), purple = toLab([106, 63, 160])
  assert.ok(harmony(navy, white) > 0.85)
  assert.ok(harmony(red, white) > harmony(red, purple))
  assert.ok(harmony(red, rust) > harmony(red, purple), 'same hue family beats a clash')
})

test('outfits come from the closet and prefer what you picked', () => {
  const item = (id, cat, rgb, type = null) => ({ id, cat, type, lab: toLab(rgb) })
  const items = [
    item('t1', 'tops', [244, 244, 242], 'tee'),
    item('t2', 'tops', [106, 63, 160], 'henley'),
    item('b1', 'pants', [60, 90, 128], 'baggy'),
    item('s1', 'shoes', [20, 20, 20], 'boots'),
  ]
  const looks = buildOutfits(items, { pants: ['baggy'], tops: ['henley'], jackets: [], shoes: [] }, [])
  assert.ok(looks.length >= 2)
  assert.ok(looks.every((o) => o.pieces.some((p) => p.cat === 'tops') && o.pieces.some((p) => p.cat === 'pants')))
  assert.ok(looks[0].pieces.some((p) => p.id === 's1'), 'shoes get added when you have them')
  assert.equal(buildOutfits(items.filter((i) => i.cat !== 'pants')).length, 0)
})

test('brands stay inside the budget and match the style', () => {
  const dna = fresh()
  for (let i = 0; i < 4; i++) swipe(dna, { ...baggyStreet, id: 'x' + i }, 2)
  const sum = summary(dna)
  const cheap = rankBrands(sum, 'men', 1, brands)
  assert.ok(cheap.length && cheap.every((b) => b.tier === 1))
  const mid = rankBrands(sum, 'men', 2, brands)
  assert.ok(mid.slice(0, 5).every((b) => b.vibes.some((v) => v === 'street' || v === 'skate')), mid.slice(0, 5).map((b) => b.name).join())
  assert.ok(!mid.some((b) => b.name === 'Ralph Lauren'))
})

test('creators share at least one vibe', () => {
  const dna = fresh()
  swipe(dna, slimPrep, 2)
  const list = rankCreators(summary(dna), 'men', creators)
  assert.ok(list.length)
  assert.ok(list.every((c) => c.vibes.includes('oldmoney')))
  assert.equal(list[0].dresses, 'men')
})

test('search queries carry the cut, vibe and season', () => {
  const dna = fresh()
  swipe(dna, baggyStreet, 2)
  const qs = queries(summary(dna), 'men')
  assert.ok(qs[0].includes('baggy jeans') && qs[0].includes('streetwear') && qs[0].endsWith('men'))
  assert.ok(qs.some((q) => q.includes('fall')))
})

test('every flat draws', () => {
  const all = [
    ...Object.keys(CUTS).map(jeans),
    ...Object.keys(TOP_KINDS).map(topFlat),
    ...Object.keys(JACKETS).map(jacketFlat),
    ...Object.keys(SHOES).map(shoeFlat),
  ]
  for (const svg of all) assert.match(svg.trim(), /^<svg[\s\S]*<\/svg>$/)
  assert.ok(!/NaN|undefined/.test(all.join('')))
})

test('skipping every outfit still gives brands and creators from the wardrobe picks', () => {
  const dna = fresh()
  for (let i = 0; i < 16; i++) swipe(dna, { ...baggyStreet, id: 'n' + i }, -1)
  dna.picks.pants = ['baggy']
  dna.picks.tops = ['hoodie']
  const sum = summary(dna)
  assert.ok(sum.fromPicks)
  assert.equal(sum.vibes[0][0], 'street')
  assert.ok(rankBrands(sum, 'men', 2, brands).length > 0)
  assert.ok(rankCreators(sum, 'men', creators).length > 0)
})

test('tiktoks follow the answers and skip ones they passed on', async () => {
  const { rankVideos } = await import('../src/match.js')
  const dna = fresh()
  for (let i = 0; i < 3; i++) swipe(dna, { ...baggyStreet, id: 'a' + i }, 1)
  const passed = outfits.find((o) => o.tiktok && o.vibes[0] === 'street' && o.dresses === 'men')
  dna.swiped.push([passed.id, -1])
  const vids = rankVideos(summary(dna), 'men', outfits, dna.swiped)
  assert.ok(vids.length >= 3)
  assert.ok(vids.slice(0, 3).every((v) => v.vibes.includes('street') || v.vibes.includes('skate')))
  assert.ok(vids.every((v) => v.dresses === 'men' && v.id !== passed.id))
})
