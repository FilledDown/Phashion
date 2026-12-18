import { colors, platforms, styles } from './data.js'
import { rank } from './match.js'
import { colorsFromImage } from './palette.js'

const $ = (s) => document.querySelector(s)
const fresh = () => ({ styles: [], dresses: 'all', where: Object.keys(platforms), colors: [], done: false })

let profile = { ...fresh(), ...JSON.parse(localStorage.getItem('phashion') || '{}') }
let step = 1
let filter = null

const save = () => localStorage.setItem('phashion', JSON.stringify(profile))
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

function swap(fn) {
  if (document.startViewTransition && !calm) document.startViewTransition(fn)
  else fn()
}

function shake(el) {
  el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 320 })
}

function show(screen) {
  $('#hero').hidden = screen !== 'hero'
  $('#flow').hidden = screen !== 'flow'
  $('#results').hidden = screen !== 'results'
  $('#restart').hidden = screen === 'hero'
  scrollTo({ top: 0 })
}

const reelPics = ['minimal', 'extra1', 'quiet', 'romantic', 'street', 'extra4', 'casual', 'extra2', 'tailored', 'color', 'extra5', 'vintage', 'extra3', 'workwear', 'extra6']
for (let c = 0; c < 3; c++) {
  const col = document.createElement('div')
  col.className = 'col'
  const pics = reelPics.slice(c * 5, c * 5 + 5)
  for (const p of [...pics, ...pics]) {
    const img = document.createElement('img')
    img.src = `img/${p}.jpg`
    img.alt = ''
    col.append(img)
  }
  $('#reel').append(col)
}

for (const [id, s] of Object.entries(styles)) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'look'
  b.dataset.id = id
  b.innerHTML = `<img src="${s.img}" alt=""><span class="name">${s.name}</span><span class="pick"></span>`
  b.onclick = () => {
    const i = profile.styles.indexOf(id)
    if (i >= 0) profile.styles.splice(i, 1)
    else if (profile.styles.length < 3) profile.styles.push(id)
    else return shake($('#count'))
    save()
    paintLooks()
  }
  $('#looks').append(b)
}

function paintLooks() {
  document.querySelectorAll('.look').forEach((b) => {
    const i = profile.styles.indexOf(b.dataset.id)
    b.classList.toggle('on', i >= 0)
    b.querySelector('.pick').textContent = i >= 0 ? i + 1 : ''
  })
  paintNav()
}

for (const [id, p] of Object.entries(platforms)) {
  const b = document.createElement('button')
  b.type = 'button'
  b.dataset.v = id
  b.style.setProperty('--dot', p.color)
  b.innerHTML = `<i></i>${p.name}`
  b.onclick = () => {
    const i = profile.where.indexOf(id)
    if (i >= 0 && profile.where.length === 1) return shake(b)
    if (i >= 0) profile.where.splice(i, 1)
    else profile.where.push(id)
    save()
    paintPills()
  }
  $('#where').append(b)
}

document.querySelectorAll('#dresses button').forEach((b) => {
  b.onclick = () => {
    profile.dresses = b.dataset.v
    save()
    paintPills()
  }
})

function paintPills() {
  document.querySelectorAll('#dresses button').forEach((b) => b.classList.toggle('on', b.dataset.v === profile.dresses))
  document.querySelectorAll('#where button').forEach((b) => b.classList.toggle('on', profile.where.includes(b.dataset.v)))
}

for (const [name, hex] of colors) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'swatch'
  b.dataset.hex = hex
  b.style.setProperty('--c', hex)
  b.innerHTML = `<span></span>${name}`
  b.onclick = () => {
    const i = profile.colors.indexOf(hex)
    if (i >= 0) profile.colors.splice(i, 1)
    else if (profile.colors.length < 6) profile.colors.push(hex)
    else return shake($('#count'))
    save()
    paintSwatches()
  }
  $('#swatches').append(b)
}

function paintSwatches() {
  document.querySelectorAll('.swatch').forEach((b) => b.classList.toggle('on', profile.colors.includes(b.dataset.hex)))
  paintNav()
}

async function addPhotos(files) {
  for (const file of [...files].filter((f) => f.type.startsWith('image/')).slice(0, 4)) {
    const shot = document.createElement('div')
    shot.className = 'shot loading'
    shot.innerHTML = `<img src="${URL.createObjectURL(file)}" alt=""><div class="found"></div>`
    $('#shots').append(shot)
    try {
      const found = await colorsFromImage(file)
      shot.classList.remove('loading')
      found.forEach((c, i) => {
        const dot = document.createElement('span')
        dot.style.background = c.hex
        dot.style.animationDelay = `${i * 80}ms`
        dot.title = c.name
        shot.querySelector('.found').append(dot)
        if (!profile.colors.includes(c.hex) && profile.colors.length < 6) profile.colors.push(c.hex)
      })
    } catch (err) {
      shot.remove()
    }
  }
  save()
  paintSwatches()
}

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

function paintNav() {
  $('#flow').dataset.step = step
  document.querySelectorAll('.step').forEach((s) => s.classList.toggle('active', +s.dataset.step === step))
  document.querySelectorAll('.progress span').forEach((s, i) => s.classList.toggle('on', i < step))
  const next = $('#next')
  if (step === 1) {
    $('#count').textContent = `${profile.styles.length} of 3 picked`
    next.disabled = !profile.styles.length
  } else if (step === 2) {
    $('#count').textContent = `${profile.where.length} platform${profile.where.length === 1 ? '' : 's'}`
    next.disabled = false
  } else {
    $('#count').textContent = profile.colors.length ? `${profile.colors.length} of 6 colors` : 'Colors are optional'
    next.disabled = false
  }
  next.firstChild.textContent = step === 3 ? 'Show my matches ' : 'Next '
}

function setStep(n) {
  step = n
  paintNav()
  scrollTo({ top: 0 })
}

const goStep = (n) => swap(() => setStep(n))

$('#start').onclick = () => swap(() => {
  show('flow')
  setStep(1)
})
$('#back').onclick = () => (step === 1 ? swap(() => show('hero')) : goStep(step - 1))
$('#next').onclick = () => {
  if (step < 3) return goStep(step + 1)
  profile.done = true
  save()
  swap(() => {
    show('results')
    paintResults()
  })
}
$('#restart').onclick = () => {
  profile = fresh()
  save()
  filter = null
  $('#shots').innerHTML = ''
  paintLooks()
  paintPills()
  paintSwatches()
  swap(() => show('hero'))
}

const nameOf = (hex) => colors.find((c) => c[1] === hex)?.[0] || hex
const initials = (name) => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function paintResults() {
  const mine = profile.styles.map((s) => styles[s].name)
  $('#you-title').textContent = mine.join(' + ')
  $('#you-colors').innerHTML = profile.colors.map((hex) => `<span style="--c:${hex}" title="${nameOf(hex)}"></span>`).join('')

  $('#filters').innerHTML = ''
  for (const id of [null, ...profile.where]) {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = id ? platforms[id].name : 'All'
    b.classList.toggle('on', filter === id)
    b.onclick = () => {
      filter = id
      paintResults()
    }
    $('#filters').append(b)
  }

  const list = rank(profile).filter((c) => {
    const where = Object.keys(c.links)
    return filter ? where.includes(filter) : where.some((p) => profile.where.includes(p))
  })

  $('#cards').innerHTML = list.length ? '' : '<p class="empty">Nobody here yet. Try another platform, or pick one more style.</p>'
  list.forEach((c, i) => {
    const pct = Math.round(c.score * 100)
    const strip = styles[c.styles[0]].palette.map((hex) => `<i style="background:${hex}"></i>`).join('')
    const card = document.createElement('article')
    card.className = 'card'
    card.style.setProperty('--d', `${Math.min(i, 10) * 60}ms`)
    card.innerHTML = `
      <div class="strip">${strip}<b>${initials(c.name)}</b></div>
      <div class="ring" style="--p:${pct}"><svg viewBox="0 0 40 40"><circle r="17" cx="20" cy="20"/><circle class="arc" r="17" cx="20" cy="20"/></svg><span>${pct}%</span></div>
      <h3></h3>
      <p class="tags">${c.styles.map((s) => `<span class="${c.shared.includes(s) ? 'hit' : ''}">${styles[s].name}</span>`).join('')}</p>
      <p class="about"></p>
      <div class="links">${Object.entries(c.links).map(([p, url]) => `<a href="${url}" target="_blank" rel="noopener">${platforms[p].name} ↗</a>`).join('')}</div>`
    card.querySelector('h3').textContent = c.name
    card.querySelector('.about').textContent = c.about
    $('#cards').append(card)
  })

  $('#tricks').innerHTML = ''
  for (const id of profile.styles.slice(0, 2)) {
    const s = styles[id]
    const el = document.createElement('div')
    el.className = 'trick'
    el.innerHTML = `<img src="${s.img}" alt=""><div><h3>${s.name}</h3><ol>${s.tips.map((t) => `<li>${t}</li>`).join('')}</ol></div>`
    $('#tricks').append(el)
  }
  if (profile.colors.length >= 2) {
    const [a, b, c] = profile.colors.map(nameOf)
    const el = document.createElement('div')
    el.className = 'trick colors'
    el.innerHTML = `<div class="chips">${profile.colors.map((hex) => `<span style="--c:${hex}"></span>`).join('')}</div>
      <div><h3>Your colors</h3><ol>
        <li>Make ${a.toLowerCase()} the base and ${b.toLowerCase()} the second color in most outfits.</li>
        ${c ? `<li>Save ${c.toLowerCase()} for one accent, like shoes, a bag or a hat.</li>` : ''}
        <li>When you buy something new, hold it next to these. If it doesn't sit with at least two of them, skip it.</li>
      </ol></div>`
    $('#tricks').append(el)
  }

  $('#dig').innerHTML = ''
  for (const id of profile.styles) {
    for (const p of profile.where) {
      const a = document.createElement('a')
      a.href = platforms[p].search(styles[id])
      a.target = '_blank'
      a.rel = 'noopener'
      a.style.setProperty('--dot', platforms[p].color)
      a.innerHTML = `<i></i>${styles[id].name} on ${platforms[p].name} ↗`
      $('#dig').append(a)
    }
  }
}

paintLooks()
paintPills()
paintSwatches()
if (profile.done && profile.styles.length) {
  show('results')
  paintResults()
}
window.phashion = { profile, rank }
