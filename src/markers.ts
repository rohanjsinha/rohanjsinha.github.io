// Render photorealistic transparent 3D isometric Indian Railways train sprites
// matched by train category — zero background circle, zero border, upright at
// every heading with a gentle track-aligned tilt and smooth horizontal flip.

type SpriteKey = 'vande' | 'wap7' | 'express' | 'steam'

const spriteSpecs: Record<SpriteKey, { url: string; zoom: number; baseDeg: number }> = {
  vande: { url: '/sprites/vande.png?v=2', zoom: 1.06, baseDeg: 118 },
  wap7: { url: '/sprites/wap7.png?v=2', zoom: 1.12, baseDeg: 114 },
  express: { url: '/sprites/express.png?v=2', zoom: 1.14, baseDeg: 112 },
  steam: { url: '/sprites/steam.png?v=2', zoom: 1.04, baseDeg: 116 },
}

const images: Partial<Record<SpriteKey, HTMLImageElement>> = {}
const cache = new Map<number, HTMLCanvasElement>()

function groupToSprite(group: number): SpriteKey {
  if (group === 0) return 'vande' // Vande Bharat
  if (group === 1 || group === 2) return 'wap7' // Rajdhani & Shatabdi
  if (group === 6) return 'steam' // Special heritage
  return 'express' // Express, Passenger, Suburban, Parcel
}

let startedLoading = false
function ensureLoaded() {
  if (startedLoading || typeof Image === 'undefined') return
  startedLoading = true
  for (const key of Object.keys(spriteSpecs) as SpriteKey[]) {
    const img = new Image()
    img.decoding = 'async'
    img.src = spriteSpecs[key].url
    img.onload = () => {
      images[key] = img
      cache.clear()
      // Ask the map to repaint once the crisp sprite finishes downloading
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('resize'))
    }
  }
}

export function trainMarker(group: number, heading: number) {
  ensureLoaded()
  const step = ((Math.round(heading / 5) % 72) + 72) % 72
  const cacheKey = group * 72 + step
  const saved = cache.get(cacheKey)
  if (saved) return saved

  const size = 192
  const tile = document.createElement('canvas')
  tile.width = tile.height = size
  const ctx = tile.getContext('2d')!

  const spriteKey = groupToSprite(group)
  const spec = spriteSpecs[spriteKey]
  const img = images[spriteKey]

  if (img && img.complete && img.naturalWidth > 0) {
    const deg = step * 5
    // Keep sprite ALWAYS upright (roof up, wheels down): face right for 0..180°, flip for 180..360°
    const facingLeft = deg > 180 && deg < 360
    const rawDelta = facingLeft ? 360 - deg - spec.baseDeg : deg - spec.baseDeg
    const clampedDeg = Math.max(-26, Math.min(26, rawDelta * 0.36))
    const rad = (clampedDeg * Math.PI) / 180
    const drawSize = size * 0.92 * spec.zoom

    ctx.save()
    ctx.translate(size / 2, size / 2)
    ctx.shadowColor = 'rgba(8, 22, 42, 0.38)'
    ctx.shadowBlur = 9
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 5
    if (facingLeft) ctx.scale(-1, 1)
    ctx.rotate(rad)
    ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize)
    ctx.restore()

    if (cache.size > 256) cache.delete(cache.keys().next().value!)
    cache.set(cacheKey, tile)
  }

  return tile
}
