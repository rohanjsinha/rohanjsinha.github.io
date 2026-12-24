import { groups } from './core/catalog'

// Render a sleek top-down high-speed bullet train marker oriented to the
// train's exact heading, with a crisp white rim, glossy roof sheen, twin
// cockpit windshield, dual headlights, and soft directional drop shadow.
const cache = new Map<number, HTMLCanvasElement>()

function capsulePath(
  ctx: CanvasRenderingContext2D,
  lenFront: number,
  lenBack: number,
  halfW: number,
) {
  ctx.beginPath()
  // Aerodynamic tapered nose facing +X (east in local frame before rotation)
  ctx.moveTo(lenFront, 0)
  ctx.bezierCurveTo(lenFront - 1, halfW * 0.62, lenFront - 6.5, halfW, lenFront - 11.5, halfW)
  ctx.lineTo(-lenBack + 4.5, halfW)
  ctx.quadraticCurveTo(-lenBack, halfW, -lenBack, halfW - 4.2)
  ctx.lineTo(-lenBack, -halfW + 4.2)
  ctx.quadraticCurveTo(-lenBack, -halfW, -lenBack + 4.5, -halfW)
  ctx.lineTo(lenFront - 11.5, -halfW)
  ctx.bezierCurveTo(lenFront - 6.5, -halfW, lenFront - 1, -halfW * 0.62, lenFront, 0)
  ctx.closePath()
}

export function trainMarker(group: number, heading: number) {
  const step = ((Math.round(heading / 5) % 72) + 72) % 72
  const key = group * 72 + step
  const saved = cache.get(key)
  if (saved) return saved

  const size = 168
  const tile = document.createElement('canvas')
  tile.width = tile.height = size
  const ctx = tile.getContext('2d')!
  // heading 0 = North (-Y on canvas), 90 = East (+X on canvas)
  const rad = ((step * 5 - 90) * Math.PI) / 180
  const paint = groups[group].color

  // Draw the crisp marker body into an offscreen buffer first so shadow stays fixed
  const body = document.createElement('canvas')
  body.width = body.height = size
  const b = body.getContext('2d')!
  b.save()
  b.translate(size / 2, size / 2)
  b.scale(3.1, 3.1)
  b.rotate(rad)

  // Outer white halo rim for high legibility on light, dark & satellite maps
  capsulePath(b, 18.5, 16.5, 6.8)
  b.fillStyle = '#ffffff'
  b.fill()

  // Main body in train-category color
  capsulePath(b, 16.6, 14.8, 5.15)
  b.fillStyle = paint
  b.fill()

  // Subtle dark side shading / trim along the flanks
  b.save()
  capsulePath(b, 16.6, 14.8, 5.15)
  b.clip()
  const sheen = b.createLinearGradient(0, -5.4, 0, 5.4)
  sheen.addColorStop(0, 'rgba(255,255,255,0.42)')
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.14)')
  sheen.addColorStop(0.7, 'rgba(0,0,0,0.06)')
  sheen.addColorStop(1, 'rgba(0,0,0,0.28)')
  b.fillStyle = sheen
  b.fillRect(-16, -6, 35, 12)

  // Crisp center racing stripe
  b.fillStyle = 'rgba(255,255,255,0.92)'
  b.fillRect(-14.6, -1.05, 22.8, 2.1)

  // Roof vent / pantograph accent near rear
  b.fillStyle = '#14263c'
  b.globalAlpha = 0.6
  b.fillRect(-9.2, -2.7, 3.8, 5.4)
  b.fillStyle = '#dce8f5'
  b.fillRect(-8.3, -1.7, 2.0, 3.4)
  b.globalAlpha = 1

  // Dark rear window bar
  b.fillStyle = '#12263f'
  b.fillRect(-14.8, -3.5, 1.8, 7.0)

  // Sleek wrap-around cockpit windshield
  b.beginPath()
  b.moveTo(12.2, 0)
  b.quadraticCurveTo(10.8, 4.1, 6.2, 4.35)
  b.lineTo(4.6, 4.35)
  b.quadraticCurveTo(7.4, 0, 4.6, -4.35)
  b.lineTo(6.2, -4.35)
  b.quadraticCurveTo(10.8, -4.1, 12.2, 0)
  b.closePath()
  b.fillStyle = '#0f233b'
  b.fill()

  // Tiny windshield glint
  b.beginPath()
  b.moveTo(9.8, -1.2)
  b.quadraticCurveTo(8.5, -2.9, 6.6, -3.0)
  b.lineTo(6.0, -2.1)
  b.quadraticCurveTo(7.6, -1.9, 8.8, -0.7)
  b.closePath()
  b.fillStyle = 'rgba(205,235,255,0.65)'
  b.fill()

  // Dual glowing LED headlights at the nose tip
  b.fillStyle = '#fff5b8'
  b.beginPath()
  b.ellipse(14.3, -1.9, 1.15, 0.72, 0.25, 0, Math.PI * 2)
  b.fill()
  b.beginPath()
  b.ellipse(14.3, 1.9, 1.15, 0.72, -0.25, 0, Math.PI * 2)
  b.fill()

  b.restore()

  // Tiny crisp dark outline inside the white rim for ultra-sharp definition
  capsulePath(b, 16.6, 14.8, 5.15)
  b.strokeStyle = 'rgba(12, 34, 62, 0.35)'
  b.lineWidth = 0.65
  b.stroke()

  b.restore()

  // Composite with a soft fixed drop shadow onto the final cached tile
  ctx.shadowColor = 'rgba(9, 25, 48, 0.45)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 4
  ctx.drawImage(body, 0, 0)

  if (cache.size > 224) cache.delete(cache.keys().next().value!)
  cache.set(key, tile)
  return tile
}
