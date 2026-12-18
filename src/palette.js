import { hexToLab, labDist, nearestColor } from './match.js'

const toHex = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)

// rough rgb skin test (kovac et al.) so faces and arms don't turn into a "blush" swatch
const isSkin = (r, g, b) => r > 95 && g > 40 && b > 20 && r > g && r > b && r - g > 15 && Math.max(r, g, b) - Math.min(r, g, b) > 15

export function kmeans(points, k, iters = 20) {
  const centers = [points[Math.floor(points.length / 2)]]
  while (centers.length < k) {
    let far = points[0], fd = -1
    for (const p of points) {
      const d = Math.min(...centers.map((c) => labDist(p, c)))
      if (d > fd) { fd = d; far = p }
    }
    if (fd <= 0) break
    centers.push(far)
  }

  let groups = []
  for (let i = 0; i < iters; i++) {
    groups = centers.map(() => [])
    for (const p of points) {
      let best = 0, bd = Infinity
      centers.forEach((c, j) => {
        const d = labDist(p, c)
        if (d < bd) { bd = d; best = j }
      })
      groups[best].push(p)
    }
    groups.forEach((g, j) => {
      if (!g.length) return
      centers[j] = [0, 1, 2].map((a) => g.reduce((t, p) => t + p[a], 0) / g.length)
    })
  }
  return centers.map((c, j) => ({ lab: c, share: groups[j].length / points.length }))
}

export async function colorsFromImage(file) {
  const bitmap = await createImageBitmap(file)
  const s = Math.min(1, 80 / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * s)), h = Math.max(1, Math.round(bitmap.height * s))
  const ctx = new OffscreenCanvas(w, h).getContext('2d')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const px = ctx.getImageData(0, 0, w, h).data

  // the middle of the frame is usually the outfit, the edges are usually the wall behind it
  const points = []
  for (let y = Math.floor(h * 0.15); y < h * 0.9; y++) {
    for (let x = Math.floor(w * 0.2); x < w * 0.8; x++) {
      const i = (y * w + x) * 4
      const r = px[i], g = px[i + 1], b = px[i + 2]
      if (px[i + 3] < 128 || isSkin(r, g, b)) continue
      points.push(hexToLab(toHex(r, g, b)))
    }
  }

  if (points.length < 20) return []
  const found = new Map()
  for (const c of kmeans(points, 5).sort((a, b) => b.share - a.share)) {
    if (c.share < 0.06) continue
    const [name, hex] = nearestColor(c.lab)
    found.set(name, { name, hex, share: (found.get(name)?.share || 0) + c.share })
  }
  return [...found.values()]
}
