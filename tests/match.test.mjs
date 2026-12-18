import assert from 'node:assert/strict'
import test from 'node:test'
import { creators, styles } from '../src/data.js'
import { hexToLab, labDist, nearestColor, rank } from '../src/match.js'
import { kmeans } from '../src/palette.js'

test('every creator uses real styles and has a link', () => {
  for (const c of creators) {
    assert.ok(c.styles.every((s) => styles[s]), c.name)
    assert.ok(Object.values(c.links).every((u) => u.startsWith('https://')), c.name)
  }
})

test('oklab: white is L=1, black is L=0', () => {
  assert.ok(Math.abs(hexToLab('#FFFFFF')[0] - 1) < 1e-4)
  assert.ok(Math.abs(hexToLab('#000000')[0]) < 1e-9)
})

test('nearest named color', () => {
  assert.equal(nearestColor(hexToLab('#1E2B46'))[0], 'Navy')
  assert.equal(nearestColor(hexToLab('#FDFDFD'))[0], 'White')
})

test('tailored menswear puts menswear tailoring people first', () => {
  const top = rank({ styles: ['tailored'], dresses: 'men', colors: [] }).slice(0, 3).map((c) => c.name)
  assert.ok(top.includes('Derek Guy'))
  assert.ok(top.every((n) => creators.find((c) => c.name === n).styles.includes('tailored')))
})

test('nobody with zero shared styles shows up', () => {
  for (const c of rank({ styles: ['romantic'], dresses: 'all', colors: [] })) assert.ok(c.styles.includes('romantic'))
})

test('colors break ties between creators with the same styles', () => {
  const neutral = rank({ styles: ['minimal', 'color'], dresses: 'all', colors: ['#111111', '#F4F4F2', '#9A9A9A'] })
  const loud = rank({ styles: ['minimal', 'color'], dresses: 'all', colors: ['#E63946', '#FFC300', '#2541B2'] })
  const pos = (list, name) => list.findIndex((c) => c.name === name)
  assert.ok(pos(neutral, 'Justine Leconte') < pos(loud, 'Justine Leconte'))
})

test('kmeans splits two obvious blobs', () => {
  const pts = []
  for (let i = 0; i < 50; i++) pts.push([0.2 + i * 1e-4, 0, 0], [0.9 - i * 1e-4, 0.1, 0])
  const res = kmeans(pts, 2).sort((a, b) => a.lab[0] - b.lab[0])
  assert.ok(labDist(res[0].lab, [0.2, 0, 0]) < 0.01)
  assert.ok(labDist(res[1].lab, [0.9, 0.1, 0]) < 0.01)
  assert.equal(res[0].share, 0.5)
})
