const FALLBACK = [[242, 239, 232], [53, 73, 94], [166, 124, 82]]

const toHex = (c) => '#' + c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// حسابات على البكسلات فقط (data بصيغة RGBA)
export function analyzePixels(data) {
  const pixels = []
  const buckets = new Map()
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    const p = [data[i], data[i + 1], data[i + 2]]
    pixels.push(p)
    const key = p.map((v) => Math.round(v / 24)).join(',')
    const e = buckets.get(key) || { sum: [0, 0, 0], count: 0 }
    p.forEach((v, k) => (e.sum[k] += v))
    e.count++
    buckets.set(key, e)
  }
  if (!pixels.length) throw new Error('empty image')

  // أكثر 3 ألوان انتشاراً ومختلفة عن بعضها
  const picked = []
  for (const e of [...buckets.values()].sort((a, b) => b.count - a.count)) {
    const c = e.sum.map((v) => v / e.count)
    if (picked.every((p) => distance(p, c) > 55)) picked.push(c)
    if (picked.length === 3) break
  }

  // كل بكسل يُحسب لأقرب لون من المختارة
  const counts = picked.map(() => 0)
  let sum = 0
  let sumSq = 0
  let warmth = 0
  for (const p of pixels) {
    let best = 0
    picked.forEach((c, k) => {
      if (distance(p, c) < distance(p, picked[best])) best = k
    })
    counts[best]++
    const lum = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255
    sum += lum
    sumSq += lum * lum
    warmth += (p[0] - p[2]) / 255
  }

  const order = picked.map((_, k) => k).sort((a, b) => counts[b] - counts[a])
  const colors = order.map((k) => picked[k])
  const shares = order.map((k) => Math.round((counts[k] / pixels.length) * 100))
  while (colors.length < 3) {
    colors.push(FALLBACK[colors.length])
    shares.push(0)
  }
  shares[0] = 100 - shares[1] - shares[2]

  const mean = sum / pixels.length
  const contrast = Math.sqrt(Math.max(0, sumSq / pixels.length - mean * mean))
  const temp = warmth / pixels.length

  return {
    colors: { primary: toHex(colors[0]), secondary: toHex(colors[1]), accent: toHex(colors[2]) },
    ratios: { primary: shares[0], secondary: shares[1], accent: shares[2] },
    light: {
      brightness: Math.round(mean * 100),
      temperature: temp > 0.06 ? 'دافئة' : temp < -0.06 ? 'باردة' : 'محايدة',
      contrast: contrast > 0.27 ? 'عالي' : contrast > 0.15 ? 'متوسط' : 'منخفض'
    }
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function draw(img, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0, width, height)
  return { canvas, ctx }
}

// يحلل الصورة ويرجع نسخة مصغرة منها للحفظ
export async function analyzeImage(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const scale = Math.min(1, 900 / Math.max(img.width, img.height))
    const small = draw(img, Math.round(img.width * scale), Math.round(img.height * scale))
    const { ctx } = draw(img, 64, 64)
    return {
      image: small.canvas.toDataURL('image/jpeg', 0.75),
      ...analyzePixels(ctx.getImageData(0, 0, 64, 64).data)
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}
