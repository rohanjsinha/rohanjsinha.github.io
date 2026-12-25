// Render photorealistic transparent 3D isometric Indian Railways train sprites
// matched by train category — zero background circle, zero border, aligned
// directly along the moving direction (track tangent) at 2° precision while
// flipping horizontally on westbound headings so the train always stays upright.

type SpriteKey = 'vande' | 'wap7' | 'express' | 'steam' | 'local'

// baseDeg = measured compass bearing of each sprite's unflipped nose/rail axis
// scale = safe fit inside the 256×256 tile so no nose or shadow clips at 45°
// dy = vertical pixel offset so the locomotive body center rides directly on the rail
const spriteSpecs: Record<SpriteKey, { url: string; scale: number; baseDeg: number; dy: number }> = {
  vande: { url: '/sprites/vande.png?v=2', scale: 0.86, baseDeg: 111.9, dy: -0.8 },
  wap7: { url: '/sprites/wap7.png?v=2', scale: 0.88, baseDeg: 108.8, dy: 0.9 },
  express: { url: '/sprites/express.png?v=2', scale: 0.88, baseDeg: 107.8, dy: -1.9 },
  steam: { url: '/sprites/steam.png?v=2', scale: 0.8, baseDeg: 115.7, dy: 10.6 },
  local: { url: '/sprites/local.png?v=1', scale: 0.84, baseDeg: 111.8, dy: 13.6 },
}

const images: Partial<Record<SpriteKey, HTMLImageElement>> = {}
const cache = new Map<number, HTMLCanvasElement>()

function groupToSprite(group: number): SpriteKey {
  if (group === 0) return 'vande' // Vande Bharat
  if (group === 1 || group === 2) return 'wap7' // Rajdhani & Shatabdi
  if (group === 5) return 'local' // Suburban / Local EMU
  if (group === 6) return 'steam' // Special heritage
  return 'express' // Express, Passenger, Parcel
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
  const step = ((Math.round(heading / 2) % 180) + 180) % 180
  const cacheKey = group * 180 + step
  const saved = cache.get(cacheKey)
  if (saved) return saved

  const size = 256
  const tile = document.createElement('canvas')
  tile.width = tile.height = size
  const ctx = tile.getContext('2d')!

  const spriteKey = groupToSprite(group)
  const spec = spriteSpecs[spriteKey]
  const img = images[spriteKey]

  if (img && img.complete && img.naturalWidth > 0) {
    const deg = step * 2
    // Face right for eastbound headings (0°..180°), flip horizontally for westbound (180°..360°)
    // so the locomotive stays upright while its nose follows the exact track tangent.
    const facingLeft = deg > 180 && deg < 360
    const rotDeg = facingLeft ? 360 - deg - spec.baseDeg : deg - spec.baseDeg
    const rad = (rotDeg * Math.PI) / 180
    const drawSize = size * spec.scale

    ctx.save()
    ctx.translate(size / 2, size / 2)
    ctx.shadowColor = 'rgba(8, 22, 42, 0.38)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 4
    if (facingLeft) ctx.scale(-1, 1)
    ctx.rotate(rad)
    ctx.drawImage(img, -drawSize / 2, -drawSize / 2 + spec.dy * spec.scale, drawSize, drawSize)
    ctx.restore()

    if (cache.size > 400) cache.delete(cache.keys().next().value!)
    cache.set(cacheKey, tile)
  }

  return tile
}
