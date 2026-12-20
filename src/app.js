import { CUTS, JACKETS, SHOES, TOP_KINDS, jacketFlat, jeans, shoeFlat, skirtFlat, topFlat } from './flats.js'
import { FITS, PICKS, SEASONS, VIBES, fresh, nextCard, pick, queries, shownPicks, summary, swipe, title } from './dna.js'
import { allItems, buildOutfits, readColor, removeItem, saveItem } from './closet.js'
import { TIERS, TIER_NOTE, rankBrands, rankCreators, rankVideos, searchLinks } from './match.js'
import { compact, findChannels } from './youtube.js'
import { cutTips, fitTips, seasonTips, vibeTips } from './tips.js'

const $ = (s) => document.querySelector(s)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const ease = 'cubic-bezier(.2,.8,.2,1)'
const SWIPES = 16
const draw = { pants: jeans, skirts: skirtFlat, tops: topFlat, jackets: jacketFlat, shoes: shoeFlat }
const animated = (svg) => svg.replace(/class="line"/g, 'class="line" pathLength="1"')
const initials = (name) => name.split(/\s+/).map((w) => w.match(/\p{L}/u)?.[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const mark = (b) => (b.logo ? `<img src="${b.logo}" alt="" loading="lazy">` : `<span class="mono">${initials(b.name)}</span>`)
const face = (c) => (c.avatar ? `<img class="avatar" src="${c.avatar}" alt="" loading="lazy">` : `<div class="avatar">${initials(c.name)}</div>`)

const [outfits, brands, creators] = await Promise.all(
  ['data/outfits.json', 'data/brands.json', 'data/creators.json'].map((u) => fetch(u).then((r) => r.json())),
)

const saved = JSON.parse(localStorage.getItem('phashion3') || 'null')
let dna = saved?.dna?.picks ? saved.dna : fresh()
dna.picks.skirts ||= [] // saves from before skirts existed
let dresses = saved?.dresses || 'all'
let budget = saved?.budget || 2
let ytKey = localStorage.getItem('phashion-yt') || ''

const save = (done) => localStorage.setItem('phashion3', JSON.stringify({ dna, dresses, budget, done }))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

function show(id, label = '') {
  const go = () => {
    document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== id })
    $('#restart').hidden = id === 'hero'
    $('#step-label').textContent = label
    scrollTo({ top: 0 })
  }
  if (document.startViewTransition && !calm) document.startViewTransition(go)
  else go()
}

const reelPics = outfits.filter((o) => o.img).filter((_, i) => i % 2 === 0).slice(0, 15).map((o) => o.img)
for (let c = 0; c < 3; c++) {
  const col = document.createElement('div')
  col.className = 'col'
  const pics = reelPics.filter((_, i) => i % 3 === c)
  for (const p of [...pics, ...pics]) {
    const img = document.createElement('img')
    img.src = p
    img.alt = ''
    col.append(img)
  }
  $('#reel').append(col)
}

const half = Math.ceil(brands.length / 2)
$('#logo-rows').innerHTML = [brands.slice(0, half), brands.slice(half)].map((row, r) => {
  const tiles = row.map((b) => `<span class="logo-tile">${mark(b)}${esc(b.name)}<i>${TIERS[b.tier]}</i></span>`).join('')
  return `<div class="marquee-row${r ? ' rev' : ''}">${tiles}${tiles}</div>`
}).join('')

// clicking "watch a fit" swaps the button for that creator's tiktok, loaded only then
document.addEventListener('click', (e) => {
  const b = e.target.closest('.watch')
  if (!b) return
  const frame = document.createElement('iframe')
  frame.className = 'fit-video'
  frame.src = `https://www.tiktok.com/player/v1/${encodeURIComponent(b.dataset.video)}?autoplay=1&muted=1&loop=1&rel=0&description=0&music_info=0`
  frame.allow = 'autoplay; encrypted-media; fullscreen'
  frame.title = 'Outfit video'
  b.closest('article').append(frame)
  b.remove()
})

// the directory: small creators first, then real people pulled from Wikidata. every field is outside text and gets escaped
const ROLES = ['Small creator', 'All', 'Influencer', 'Blogger', 'Stylist', 'Editor', 'Journalist', 'Designer']
const PAGE = 48
let people = [], role = 'Small creator', shown = PAGE
const profile = (p) => [
  p.instagram && ['Instagram', `https://www.instagram.com/${encodeURIComponent(p.instagram)}/`],
  p.tiktok && ['TikTok', `https://www.tiktok.com/@${encodeURIComponent(p.tiktok)}`],
  p.youtube && ['YouTube', `https://www.youtube.com/channel/${encodeURIComponent(p.youtube)}`],
].filter(Boolean)
const personCard = (p) => `<article class="person">
    ${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : `<div class="avatar">${esc(initials(p.name))}</div>`}
    <div><h3>${esc(p.name)}</h3><p>${esc(p.about || p.role)}</p>
    <div class="links">${profile(p).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}${p.video ? `<button type="button" class="watch" data-video="${esc(p.video)}">Watch a fit</button>` : ''}</div></div>
  </article>`
function paintPeople() {
  const q = $('#dir-q').value.trim().toLowerCase()
  const hits = people.filter((p) => (role === 'All' || p.role === role) && (!q || `${p.name} ${p.about || ''} ${p.role}`.toLowerCase().includes(q)))
  $('#dir-grid').innerHTML = hits.length ? hits.slice(0, shown).map(personCard).join('') : '<p class="empty">Nobody matches that. Try a country or a role.</p>'
  $('#dir-more').hidden = hits.length <= shown
}
$('#dir-roles').innerHTML = ROLES.map((r) => `<button type="button" data-r="${r}" class="${r === role ? 'on' : ''}">${r === 'All' ? r : r === 'Small creator' ? 'Small creators' : r + 's'}</button>`).join('')
$('#dir-roles').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  role = b.dataset.r
  shown = PAGE
  $('#dir-roles').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b))
  paintPeople()
}
$('#dir-q').oninput = () => { shown = PAGE; paintPeople() }
$('#dir-more').onclick = () => { shown += PAGE; paintPeople() }
$('.nav').onclick = (e) => {
  e.preventDefault()
  const go = () => $('#people').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  if ($('#hero').hidden) { show('hero'); setTimeout(go, 450) } else go()
}
fetch('data/directory.json').then((r) => r.json()).then((d) => {
  const small = creators.filter((c) => c.niche).map((c) => ({ name: c.name, role: 'Small creator', about: c.about, tiktok: c.links.tiktok.split('@')[1], video: c.video }))
  people = [...small, ...d]
  d = people
  $('#dir-count').textContent = d.length.toLocaleString()
  paintPeople()
}).catch(() => { $('#dir-grid').innerHTML = '<p class="empty">The creator list didn\'t load. Refresh to try again.</p>' })

const deck = $('#deck')
let card = null

const deckFor = () => outfits.filter((o) => dresses === 'all' || o.dresses === dresses || o.dresses === 'all')
const swipeCount = () => Math.min(SWIPES, deckFor().length)

function dealCard() {
  const o = nextCard(dna, deckFor())
  if (!o || dna.swiped.length >= swipeCount()) return startWardrobe()
  const el = document.createElement('div')
  el.className = 'card'
  // tiktok cards use the official player, muted and looping; the card on top of it still takes the drag
  const media = o.tiktok
    ? `<iframe src="https://www.tiktok.com/player/v1/${o.tiktok}?autoplay=1&muted=1&loop=1&controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0" allow="autoplay; encrypted-media" title="Outfit video by @${o.by}" tabindex="-1" inert></iframe>
      <a class="by" href="https://www.tiktok.com/@${o.by}/video/${o.tiktok}" target="_blank" rel="noopener">@${o.by} on TikTok</a>`
    : `<img src="${o.img}" alt="" draggable="false">`
  el.innerHTML = `${media}
    <span class="stamp nope">Nope</span><span class="stamp like">Like</span><span class="stamp love">Love</span>
    <div class="card-tags">${o.vibes.map((v) => `<span>${VIBES[v]}</span>`).join('')}<span>${SEASONS[o.season]}</span></div>`
  deck.prepend(el)
  el.animate([{ transform: 'translateY(24px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: ease })
  card = { el, o }
  drag(el)
}

function decide(verdict) {
  if (!card) return
  const { el, o } = card
  card = null
  swipe(dna, o, verdict)
  save(false)
  const x = verdict < 0 ? -1 : verdict === 1 ? 1 : 0
  const y = verdict === 2 ? -1 : 0
  el.classList.add(verdict < 0 ? 'out-nope' : verdict === 2 ? 'out-love' : 'out-like')
  el.animate(
    [{ transform: el.style.transform || 'none' }, { transform: `translate(${x * 140}%, ${y * 120}%) rotate(${x * 22}deg)`, opacity: 0 }],
    { duration: 420, easing: 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' },
  ).finished.then(() => el.remove())
  paintLive()
  setTimeout(dealCard, 120)
}

function drag(el) {
  let start = null
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a')) return
    start = { x: e.clientX, y: e.clientY }
    el.setPointerCapture(e.pointerId)
    el.style.transition = 'none'
  })
  el.addEventListener('pointermove', (e) => {
    if (!start) return
    const dx = e.clientX - start.x, dy = e.clientY - start.y
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.06}deg)`
    el.style.setProperty('--nope', Math.max(0, -dx / 120))
    el.style.setProperty('--like', Math.max(0, dx / 120))
    el.style.setProperty('--love', Math.max(0, -dy / 120 - Math.abs(dx) / 240))
  })
  const end = (e) => {
    if (!start) return
    const dx = e.clientX - start.x, dy = e.clientY - start.y
    start = null
    if (dy < -110 && Math.abs(dx) < 120) return decide(2)
    if (dx > 110) return decide(1)
    if (dx < -110) return decide(-1)
    el.style.transition = `transform .45s ${ease}`
    el.style.transform = ''
    for (const k of ['--nope', '--like', '--love']) el.style.setProperty(k, 0)
  }
  el.addEventListener('pointerup', end)
  el.addEventListener('pointercancel', end)
}

$('#nope').onclick = () => decide(-1)
$('#like').onclick = () => decide(1)
$('#love').onclick = () => decide(2)
addEventListener('keydown', (e) => {
  if ($('#lab').hidden) return
  if (e.key === 'ArrowLeft') decide(-1)
  if (e.key === 'ArrowRight') decide(1)
  if (e.key === 'ArrowUp') { e.preventDefault(); decide(2) }
})

function paintLive() {
  const sum = summary(dna)
  const n = dna.swiped.length
  const total = swipeCount()
  $('#meter').style.width = `${(n / total) * 100}%`
  $('#step-label').textContent = `${Math.min(n + 1, total)} / ${total}`
  $('#live-title').textContent = n < 3 ? 'Keep going' : title(sum)
  const bars = $('#live-bars')
  const top = sum.fromPicks ? [] : sum.vibes.slice(0, 5) // the wardrobe fallback isn't something they swiped
  bars.innerHTML = top.length
    ? top.map(([k, p]) => `<div class="bar"><span>${VIBES[k]}</span><i style="--w:${Math.round(p * 100)}%"></i><b>${Math.round(p * 100)}%</b></div>`).join('')
    : '<p class="empty">Like a few outfits and your aesthetics show up here.</p>'
  const cutLean = sum.cuts.find(([k]) => (dna.tags['cut:' + k] || 0) > 0)
  $('#live-fit').textContent = n < 3 ? '-' : FITS[sum.fit]
  $('#live-cut').textContent = cutLean ? CUTS[cutLean[0]].name : '-'
  $('#live-season').textContent = sum.seasons[0] && sum.seasons[0][1] > 0 ? SEASONS[sum.seasons[0][0]] : '-'
  $('#live-colors').innerHTML = sum.colors.map((hex) => `<span style="--c:${hex}"></span>`).join('')
}

function startWardrobe() {
  show('wardrobe', 'Your wardrobe')
  $('#groups').innerHTML = shownPicks(dresses).map(([g, def, keys]) => `
    <div class="group">
      <h3>${def.name}</h3>
      <div class="options" data-g="${g}">${keys.map((k) => [k, def.items[k]]).map(([k, it]) => `
        <button class="option" type="button" data-k="${k}">${animated(draw[g](k))}<span>${it.name}</span><i class="badge"></i></button>`).join('')}
      </div>
    </div>`).join('')
  document.querySelectorAll('.options').forEach((row) => {
    row.querySelectorAll('.option').forEach((b) => {
      b.onclick = () => {
        if (!pick(dna, row.dataset.g, b.dataset.k)) {
          b.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 260 })
          return
        }
        save(false)
        paintPicks(row)
      }
    })
    paintPicks(row)
  })
}

function paintPicks(row) {
  const list = dna.picks[row.dataset.g]
  row.querySelectorAll('.option').forEach((b) => {
    const at = list.indexOf(b.dataset.k)
    b.classList.toggle('on', at >= 0)
    b.querySelector('.badge').textContent = at >= 0 ? at + 1 : ''
  })
}

$('#to-budget').onclick = () => show('last', 'Almost done')

const tierBrands = (t) => brands.filter((b) => b.tier === t).slice(0, 4).map((b) => b.name).join(', ')
$('#tiers').innerHTML = [1, 2, 3, 4].map((t) => `<button type="button" data-t="${t}"><strong>${TIERS[t]}</strong><span>${TIER_NOTE[t]}</span><em>${tierBrands(t)}</em></button>`).join('')

function paintLast() {
  document.querySelectorAll('#tiers button').forEach((b) => b.classList.toggle('on', +b.dataset.t === budget))
}
document.querySelectorAll('#tiers button').forEach((b) => { b.onclick = () => { budget = +b.dataset.t; paintLast() } })
$('#build').onclick = () => {
  save(true)
  show('results', 'Your style')
  paintResults()
}

function paintResults() {
  const sum = summary(dna)
  const [topCut] = sum.cuts[0]
  const season = sum.seasons[0]?.[0]
  const art = [['pants', sum.picks.pants[0] || topCut]]
  for (const g of ['tops', 'jackets', 'shoes']) if (sum.picks[g][0]) art.push([g, sum.picks[g][0]])
  if (art.length === 1) art.push(['tops', sum.fit === 'oversized' ? 'hoodie' : 'tee'])

  $('#dna').innerHTML = `
    <div class="dna-art n${art.length}">
      ${art.map(([g, k]) => `<div class="flat-box">${animated(draw[g](k))}<span>${PICKS[g].items[k].name}</span></div>`).join('')}
    </div>
    <div class="dna-text">
      <p class="label">Your style</p>
      <h1>${title(sum)}</h1>
      <p class="dna-meta">${FITS[sum.fit]} fits${season ? ` · best in ${SEASONS[season].toLowerCase()}` : ''} · ${dresses === 'all' ? 'menswear and womenswear' : dresses === 'men' ? 'menswear' : 'womenswear'}</p>
      <div class="bars">${sum.vibes.slice(0, 4).map(([k, p]) => `<div class="bar"><span>${VIBES[k]}</span><i style="--w:${Math.round(p * 100)}%"></i><b>${Math.round(p * 100)}%</b></div>`).join('')}</div>
      <p class="label">Jeans, best to worst</p>
      <ol class="cut-rank">${sum.cuts.map(([k]) => `<li>${CUTS[k].name}</li>`).join('')}</ol>
      ${sum.colors.length ? `<div class="dots big">${sum.colors.map((h) => `<span style="--c:${h}"></span>`).join('')}</div>` : ''}
    </div>`

  paintBrands(sum)

  const list = rankCreators(sum, dresses, creators).slice(0, 12)
  $('#creators').innerHTML = list.length
    ? list.map((c, i) => `<article class="creator" style="--d:${i * 60}ms">
        ${face(c)}
        <div><h3>${c.name}</h3><p>${c.about}</p>
        <p class="tags">${c.vibes.map((v) => `<span class="${c.shared.includes(v) ? 'hit' : ''}">${VIBES[v]}</span>`).join('')}</p>
        <div class="links">${Object.entries(c.links).map(([p, url]) => `<a href="${url}" target="_blank" rel="noopener">${{ x: 'X', youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok' }[p]} ↗</a>`).join('')}${c.video ? `<button type="button" class="watch" data-video="${c.video}">Watch a fit</button>` : ''}</div></div>
      </article>`).join('')
    : '<p class="empty">No hand-picked creators for this exact mix yet. The live results below have plenty.</p>'

  const vids = rankVideos(sum, dresses, outfits, dna.swiped).slice(0, 6)
  $('#videos').innerHTML = vids.length
    ? vids.map((v) => `<figure class="vid">
        <iframe src="https://www.tiktok.com/player/v1/${v.tiktok}?autoplay=1&muted=1&loop=1&rel=0&description=0&music_info=0" loading="lazy" allow="autoplay; encrypted-media; fullscreen" title="Outfit video by @${v.by}"></iframe>
        <figcaption><a href="https://www.tiktok.com/@${v.by}/video/${v.tiktok}" target="_blank" rel="noopener">@${v.by}</a> · ${v.vibes.map((x) => VIBES[x]).join(', ')}</figcaption>
      </figure>`).join('')
    : '<p class="empty">No videos close enough to your answers yet.</p>'

  const qs = queries(sum, dresses)
  $('#dig').innerHTML = qs.map((q) => `<div class="dig-row"><strong>${q}</strong>${Object.entries(searchLinks).map(([p, fn]) => `<a href="${fn(q)}" target="_blank" rel="noopener" class="p-${p}">${{ tiktok: 'TikTok', pinterest: 'Pinterest', youtube: 'YouTube', instagram: 'Instagram' }[p]} ↗</a>`).join('')}</div>`).join('')

  const tips = [
    [`${CUTS[topCut].name} jeans`, cutTips[topCut]],
    [`${FITS[sum.fit]} fits`, fitTips[sum.fit]],
    ...(season ? [[SEASONS[season], seasonTips[season]]] : []),
    ...(sum.vibes[0] ? [[VIBES[sum.vibes[0][0]], vibeTips[sum.vibes[0][0]]]] : []),
  ]
  $('#tricks').innerHTML = tips.map(([h, list]) => `<div class="trick"><h3>${h}</h3><ol>${list.map((t) => `<li>${t}</li>`).join('')}</ol></div>`).join('')

  paintYoutube(qs)
  paintCloset()
}

const CATS = { tops: 'Top', pants: 'Pants', skirts: 'Skirt', jackets: 'Jacket', shoes: 'Shoes' }
const pending = []

$('#file').onchange = (e) => {
  addPhotos(e.target.files)
  e.target.value = ''
}
const drop = $('#drop')
drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over') }
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = (e) => {
  e.preventDefault()
  drop.classList.remove('over')
  addPhotos(e.dataTransfer.files)
}

async function addPhotos(files) {
  for (const file of [...files].filter((f) => f.type.startsWith('image/')).slice(0, 12)) {
    try {
      const color = await readColor(file)
      pending.push({ id: crypto.randomUUID(), blob: file, ...color, cat: null, type: null })
    } catch {}
  }
  paintPending()
}

// new photos wait here until you say what they are
function paintPending() {
  $('#pending').innerHTML = pending.map((it, i) => `
    <div class="pend" data-i="${i}">
      <img src="${URL.createObjectURL(it.blob)}" alt="">
      <span class="swatch-dot" style="--c:${it.hex}"></span>
      <div class="cats">${Object.entries(CATS).map(([c, n]) => `<button type="button" data-c="${c}" class="${it.cat === c ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${it.cat ? `<select data-type><option value="">Any ${CATS[it.cat].toLowerCase()}</option>${Object.entries(PICKS[it.cat].items).map(([k, v]) => `<option value="${k}" ${it.type === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select>` : '<p class="hint">What is it?</p>'}
      <div class="pend-actions">
        <button type="button" class="ghost" data-drop>Remove</button>
        <button type="button" class="save" data-save ${it.cat ? '' : 'disabled'}>Add</button>
      </div>
    </div>`).join('')
  document.querySelectorAll('.pend').forEach((el) => {
    const it = pending[+el.dataset.i]
    el.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { it.cat = b.dataset.c; it.type = null; paintPending() } })
    el.querySelector('[data-type]')?.addEventListener('change', (e) => { it.type = e.target.value || null })
    el.querySelector('[data-drop]').onclick = () => { pending.splice(+el.dataset.i, 1); paintPending() }
    el.querySelector('[data-save]').onclick = async () => {
      pending.splice(+el.dataset.i, 1)
      await saveItem(it)
      paintPending()
      paintCloset()
    }
  })
}

async function paintCloset() {
  let items = []
  try {
    items = await allItems()
  } catch {
    $('#items').innerHTML = '<p class="empty">This browser blocked storage, so the closet can only hold photos until you leave.</p>'
    return
  }
  $('#items').innerHTML = items.length
    ? items.map((it) => `<figure class="item"><img src="${URL.createObjectURL(it.blob)}" alt=""><figcaption><span class="swatch-dot" style="--c:${it.hex}"></span>${it.type ? PICKS[it.cat].items[it.type].name : CATS[it.cat]}</figcaption><button type="button" data-rm="${it.id}" aria-label="Remove">×</button></figure>`).join('')
    : ''
  document.querySelectorAll('[data-rm]').forEach((b) => { b.onclick = async () => { await removeItem(b.dataset.rm); paintCloset() } })

  const have = (c) => items.some((i) => i.cat === c)
  const bottoms = have('pants') || have('skirts')
  if (!have('tops') || !bottoms) {
    const need = [!have('tops') && 'a top', !bottoms && 'pants or a skirt'].filter(Boolean).join(' and ')
    $('#outfits').innerHTML = items.length ? `<p class="empty">Add ${need} and outfits show up here.</p>` : ''
    return
  }
  const sum = summary(dna)
  const looks = buildOutfits(items, sum.picks, sum.colors)
  const vibe = sum.vibes[0] ? VIBES[sum.vibes[0][0]].toLowerCase() : ''
  $('#outfits').innerHTML = `<h3 class="outfits-title">Outfits from your closet</h3><div class="looks">${looks.map((o, i) => {
    const words = o.pieces.map((p) => (p.type ? PICKS[p.cat].items[p.type].name : CATS[p.cat]).toLowerCase()).join(' ')
    const q = `${words} ${vibe} outfit`
    return `<article class="look" style="--d:${i * 70}ms">
      <div class="look-grid n${o.pieces.length}">${o.pieces.map((p) => `<img src="${URL.createObjectURL(p.blob)}" alt="">`).join('')}</div>
      <div class="look-foot"><span class="score">${Math.round(Math.min(1, o.score) * 100)}% match</span>
        <a href="${searchLinks.pinterest(q)}" target="_blank" rel="noopener">Ideas on Pinterest ↗</a></div>
    </article>`
  }).join('')}</div>`
}

function paintBrands(sum) {
  $('#budget-chips').innerHTML = [1, 2, 3, 4].map((t) => `<button type="button" data-t="${t}" class="${t === budget ? 'on' : ''}">${TIERS[t]}</button>`).join('')
  document.querySelectorAll('#budget-chips button').forEach((b) => {
    b.onclick = () => {
      budget = +b.dataset.t
      save(true)
      paintBrands(summary(dna))
    }
  })
  const list = rankBrands(sum, dresses, budget, brands).slice(0, 12)
  const pics = brandPhotos(list)
  $('#brands').innerHTML = list.map((b, i) => `<a class="brand" href="${b.url}" target="_blank" rel="noopener" style="--d:${i * 40}ms">
      <div class="brand-pic"><img src="${pics[i]}" alt="" loading="lazy"></div>
      <span class="tier">${TIERS[b.tier]}</span>
      <div class="brand-body">
        <span class="mark">${mark(b)}</span>
        <h3>${b.name}</h3>
        <p>Known for ${b.known}.</p>
        ${b.why.length ? `<p class="why">Matches your ${b.why.join(' and ')}</p>` : ''}
      </div>
    </a>`).join('')
}

// brands don't get their own photos, so each card borrows the outfit from our set that looks most like it,
// and two cards on the page never share one
function brandPhotos(list) {
  const used = new Set()
  return list.map((b) => {
    const who = b.dresses || dresses
    const pool = outfits.filter((o) => o.img && (who === 'all' || o.dresses === who || o.dresses === 'all'))
    const score = (o) => o.vibes.filter((v) => b.vibes.includes(v)).length - (used.has(o.img) ? 9 : 0) + (hash(b.name + o.id) % 97) / 1000
    const best = (pool.length ? pool : outfits.filter((o) => o.img)).reduce((a, o) => (score(o) > score(a) ? o : a))
    used.add(best.img)
    return best.img
  })
}

async function paintYoutube(qs) {
  const box = $('#live-yt')
  if (!ytKey) {
    box.innerHTML = `<form class="yt-key" id="yt-form">
        <p>Add a free YouTube Data API key and Phashion pulls real channels for your exact style, ranked so smaller creators come first. The key stays in this browser.</p>
        <input id="yt-input" placeholder="YouTube API key" autocomplete="off" spellcheck="false">
        <button class="go" type="submit">Find creators</button>
        <a href="https://developers.google.com/youtube/v3/getting-started" target="_blank" rel="noopener">How to get a key ↗</a>
      </form>`
    $('#yt-form').onsubmit = (e) => {
      e.preventDefault()
      ytKey = $('#yt-input').value.trim()
      if (!ytKey) return
      localStorage.setItem('phashion-yt', ytKey)
      paintYoutube(qs)
    }
    return
  }
  box.innerHTML = '<div class="yt-grid">' + '<div class="yt skeleton"></div>'.repeat(6) + '</div>'
  try {
    const channels = (await findChannels(qs, ytKey)).slice(0, 12)
    box.innerHTML = `<div class="yt-grid">${channels.map((c, i) => `<a class="yt" href="https://www.youtube.com/${esc(c.handle || 'channel/' + c.id)}" target="_blank" rel="noopener" style="--d:${i * 50}ms">
        <div class="yt-head">${c.avatar ? `<img src="${esc(c.avatar)}" alt="">` : ''}<div><h3>${esc(c.name)}</h3><p>${compact(c.subs || 0)} subscribers</p></div></div>
        <div class="yt-vids">${c.videos.map((v) => `<img src="${esc(v.thumb || '')}" alt="" loading="lazy">`).join('')}</div>
      </a>`).join('')}</div>
      <button class="forget" id="forget" type="button">Remove my API key</button>`
    $('#forget').onclick = () => {
      localStorage.removeItem('phashion-yt')
      ytKey = ''
      paintYoutube(qs)
    }
  } catch (err) {
    box.innerHTML = `<p class="empty">YouTube didn't answer: ${esc(err.message)}</p><button class="forget" id="forget" type="button">Try a different key</button>`
    $('#forget').onclick = () => {
      localStorage.removeItem('phashion-yt')
      ytKey = ''
      paintYoutube(qs)
    }
  }
}

document.querySelectorAll('.starts button').forEach((b) => {
  b.onclick = () => {
    dresses = b.dataset.v
    dna = fresh()
    deck.innerHTML = ''
    show('lab', `1 / ${swipeCount()}`)
    paintLive()
    dealCard()
  }
})

$('#restart').onclick = () => {
  localStorage.removeItem('phashion3')
  dna = fresh()
  deck.innerHTML = ''
  card = null
  show('hero')
}

paintLast()
if (saved?.done) {
  show('results', 'Your style')
  paintResults()
}
window.phashion = { get dna() { return dna }, summary }
