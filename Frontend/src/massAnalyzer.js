const SIZE = 64

// وزن كل مربع = مساحته × اختلاف لونه عن متوسط الصورة (تقريبي)
export function massBalance(boxes, data = null) {
  const average = (x0, y0, x1, y1) => {
    const sum = [0, 0, 0]
    let n = 0
    for (let y = Math.floor(y0 * SIZE); y < Math.ceil(y1 * SIZE); y++) {
      for (let x = Math.floor(x0 * SIZE); x < Math.ceil(x1 * SIZE); x++) {
        const i = (y * SIZE + x) * 4
        for (let k = 0; k < 3; k++) sum[k] += data[i + k]
        n++
      }
    }
    return sum.map((v) => v / (n || 1))
  }

  const overall = data ? average(0, 0, 1, 1) : null
  let left = 0
  let right = 0
  for (const b of boxes) {
    let strength = 1
    if (data) {
      const c = average(b.x, b.y, b.x + b.w, b.y + b.h)
      strength = 0.3 + Math.hypot(...c.map((v, k) => v - overall[k])) / 255
    }
    const leftWidth = Math.max(0, Math.min(b.x + b.w, 0.5) - b.x)
    left += leftWidth * b.h * strength
    right += (b.w - leftWidth) * b.h * strength
  }
  const total = left + right
  if (!total) return null
  const leftShare = Math.round((left / total) * 100)
  return { left: leftShare, right: 100 - leftShare }
}

export function readPixels(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = SIZE
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, SIZE, SIZE)
        resolve(ctx.getImageData(0, 0, SIZE, SIZE).data)
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}
