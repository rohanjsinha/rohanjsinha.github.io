// Render photorealistic transparent 3D isometric Indian Railways train sprites
// matched across all 12 passenger train types — zero background circle, zero
// border, aligned directly along the moving direction (track tangent) at 2°
// precision while flipping horizontally on westbound headings to stay upright.

type SpriteKey =
  | 'vande'
  | 'wap7'
  | 'shatabdi'
  | 'amrit'
  | 'tejas'
  | 'duronto'
  | 'garibrath'
  | 'humsafar'
  | 'superfast'
  | 'express'
  | 'memu'
  | 'local'
  | 'steam'
  | 'parcel'

// baseDeg = measured compass bearing of each sprite's unflipped nose/rail axis
// scale = safe fit inside the 256×256 tile so no nose or shadow clips at 45°
// dy = vertical pixel offset so the locomotive body center rides directly on the rail
const spriteSpecs: Record<SpriteKey, { url: string; scale: number; baseDeg: number; dy: number }> = {
  vande: { url: '/sprites/vande.png?v=3', scale: 0.86, baseDeg: 112.0, dy: 0.9 },
  wap7: { url: '/sprites/wap7.png?v=3', scale: 0.88, baseDeg: 108.7, dy: 12.7 },
  shatabdi: { url: '/sprites/shatabdi.png?v=3', scale: 0.88, baseDeg: 109.1, dy: 13.4 },
  amrit: { url: '/sprites/amrit.png?v=3', scale: 0.88, baseDeg: 108.7, dy: 12.9 },
  tejas: { url: '/sprites/tejas.png?v=3', scale: 0.88, baseDeg: 108.6, dy: 12.5 },
  duronto: { url: '/sprites/duronto.png?v=3', scale: 0.88, baseDeg: 108.7, dy: 12.7 },
  garibrath: { url: '/sprites/garibrath.png?v=3', scale: 0.88, baseDeg: 109.1, dy: 13.5 },
  humsafar: { url: '/sprites/humsafar.png?v=1', scale: 0.88, baseDeg: 109.1, dy: 13.5 },
  superfast: { url: '/sprites/superfast.png?v=3', scale: 0.88, baseDeg: 109.2, dy: 13.7 },
  express: { url: '/sprites/express.png?v=3', scale: 0.88, baseDeg: 107.5, dy: 2.5 },
  memu: { url: '/sprites/memu.png?v=3', scale: 0.84, baseDeg: 111.5, dy: 2.4 },
  local: { url: '/sprites/local.png?v=3', scale: 0.84, baseDeg: 111.6, dy: 1.7 },
  steam: { url: '/sprites/steam.png?v=2', scale: 0.8, baseDeg: 115.7, dy: 10.6 },
  parcel: { url: '/sprites/parcel.png?v=2', scale: 0.88, baseDeg: 109.1, dy: 13.0 },
}

const spriteOrder: SpriteKey[] = [
  'vande',
  'wap7',
  'shatabdi',
  'amrit',
  'tejas',
  'duronto',
  'garibrath',
  'humsafar',
  'superfast',
  'express',
  'memu',
  'local',
  'steam',
  'parcel',
]

const images: Partial<Record<SpriteKey, HTMLImageElement>> = {}
const cache = new Map<string, HTMLCanvasElement>()

function resolveSprite(
  group: number,
  cat?: string,
  motionClass?: string,
  trainName?: string,
): SpriteKey {
  const c = (cat || '').toUpperCase()
  const m = (motionClass || '').toUpperCase()
  const n = (trainName || '').toUpperCase()
  if (c === 'PEXP' || group === 7 || n.includes('PARCEL')) return 'parcel'
  if (n.includes('HUMSAFAR') || n.includes('HAMSAFAR')) return 'humsafar'
  if (c === 'VNDB' || c === 'VNDS' || c === 'VNDM' || n.includes('VANDE BHARAT')) return 'vande'
  if (c === 'TEJ' || n.includes('TEJAS')) return 'tejas'
  if (c === 'RAJ' || n.includes('RAJDHANI')) return 'wap7'
  if (c === 'SHT' || c === 'JSH' || n.includes('SHATABDI')) return 'shatabdi'
  if (c === 'AMTB' || n.includes('AMRIT BHARAT')) return 'amrit'
  if (c === 'DRNT' || n.includes('DURONTO')) return 'duronto'
  if (c === 'GBR' || n.includes('GARIB RATH')) return 'garibrath'
  if (n.includes('HERITAGE') || n.includes('STEAM')) return 'steam'
  if (m === 'MEMU' || m === 'DMU' || c === 'MEMU' || c === 'DMU' || n.includes('MEMU') || n.includes('DEMU')) return 'memu'
  if (m === 'EMU' || c === 'SUB' || c === 'EMU' || n.includes('EMU') || n.includes('LOCAL')) return 'local'
  if (c === 'SUF' || c === 'TOD' || c === 'TRST' || n.includes('SUPERFAST SPECIAL') || n.includes('SF SPL')) return 'superfast'
  if (c === 'PAS') return 'memu'
  if (c === 'MEX') return 'express'
  // Fallback to category group
  if (group === 0) return 'vande'
  if (group === 1) return 'wap7'
  if (group === 2) return 'shatabdi'
  if (group === 4) return 'memu'
  if (group === 5) return 'local'
  if (group === 6) return 'superfast'
  return 'express'
}

export function spriteUrl(group: number, cat?: string, motionClass?: string, trainName?: string) {
  return spriteSpecs[resolveSprite(group, cat, motionClass, trainName)].url
}

let startedLoading = false
function ensureLoaded() {
  if (startedLoading || typeof Image === 'undefined') return
  startedLoading = true
  for (const key of spriteOrder) {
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

export function trainMarker(
  group: number,
  heading: number,
  cat?: string,
  motionClass?: string,
  trainName?: string,
) {
  ensureLoaded()
  const spriteKey = resolveSprite(group, cat, motionClass, trainName)
  const step = ((Math.round(heading / 2) % 180) + 180) % 180
  const cacheKey = `${spriteKey}:${step}`
  const saved = cache.get(cacheKey)
  if (saved) return saved

  const size = 256
  const tile = document.createElement('canvas')
  tile.width = tile.height = size
  const ctx = tile.getContext('2d')!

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

    if (cache.size > 560) cache.delete(cache.keys().next().value!)
    cache.set(cacheKey, tile)
  }

  return tile
}
