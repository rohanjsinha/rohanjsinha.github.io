import { groups } from './core/catalog'

// Render a crisp classic side-profile locomotive engine + coupled passenger
// coach (🚂🚃 style) that stays upright and flips horizontally to face the
// travel direction with a gentle track-aligned tilt.
const cache = new Map<number, HTMLCanvasElement>()

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function drawWheel(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = '#182436'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2)
  ctx.fillStyle = '#dce6f2'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2)
  ctx.fillStyle = '#2a3d56'
  ctx.fill()
}

function drawTrainShape(ctx: CanvasRenderingContext2D, paint: string, isHalo: boolean) {
  const fill = (c: string) => {
    ctx.fillStyle = isHalo ? '#ffffff' : c
    ctx.fill()
  }

  // Cute trailing steam puffs above chimney
  for (const [px, py, pr, alpha] of [
    [13.2, -13.4, 3.0, 0.92],
    [7.8, -16.8, 3.9, 0.85],
    [1.4, -18.8, 2.8, 0.72],
  ] as const) {
    ctx.beginPath()
    ctx.arc(px, py, isHalo ? pr + 1.8 : pr, 0, Math.PI * 2)
    ctx.save()
    ctx.globalAlpha = isHalo ? 1 : alpha
    fill('#f2f7fc')
    ctx.restore()
  }

  // If drawing the outer white die-cut sticker halo, trace an expanded silhouette
  if (isHalo) {
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#ffffff'
    ctx.fillStyle = '#ffffff'
    ctx.lineWidth = 4.6

    // Coach body + roof halo
    roundRect(ctx, -27.5, -6.5, 22, 13.5, 3)
    ctx.fill()
    ctx.stroke()
    // Coupler
    roundRect(ctx, -6, 1.8, 6.5, 3.5, 1)
    ctx.fill()
    ctx.stroke()
    // Engine cab + boiler + chimney halo
    roundRect(ctx, -1, -10.5, 11.5, 17.5, 2.6)
    ctx.fill()
    ctx.stroke()
    roundRect(ctx, 9, -5.2, 12.8, 12.2, 2.5)
    ctx.fill()
    ctx.stroke()
    roundRect(ctx, 13.5, -11.5, 4.8, 7.2, 1.5)
    ctx.fill()
    ctx.stroke()
    // Cowcatcher halo
    ctx.beginPath()
    ctx.moveTo(21, 1.5)
    ctx.lineTo(26.5, 8.2)
    ctx.lineTo(20.5, 8.2)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    // Wheels halo
    for (const [wx, wy, wr] of [
      [-22, 8.2, 3.3],
      [-11, 8.2, 3.3],
      [3.5, 8.0, 4.0],
      [12.2, 8.2, 3.3],
      [18.8, 8.2, 3.0],
    ] as const) {
      ctx.beginPath()
      ctx.arc(wx, wy, wr + 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    return
  }

  // ---- COUPLED PASSENGER COACH (🚃) ----
  // Coupler bar linking coach & engine
  roundRect(ctx, -6.5, 2.6, 7.0, 2.4, 0.8)
  fill('#1c2d42')

  // Coach undercarriage
  roundRect(ctx, -27.2, 4.4, 21.6, 3.0, 1.0)
  fill('#16263a')

  // Coach body (category color)
  roundRect(ctx, -27.0, -5.6, 21.2, 10.6, 2.4)
  fill(paint)

  // Cream/white roof cap
  roundRect(ctx, -27.6, -7.2, 22.4, 2.6, 1.3)
  fill('#f4f8fc')

  // Coach mid stripe
  roundRect(ctx, -26.8, 1.2, 20.8, 1.7, 0.6)
  fill('rgba(255,255,255,0.88)')

  // 3 coach passenger windows
  for (const wx of [-24.6, -18.8, -13.0]) {
    roundRect(ctx, wx, -3.5, 4.3, 4.1, 0.9)
    fill('#0e233d')
    // Tiny specular highlight
    roundRect(ctx, wx + 0.5, -3.0, 1.5, 2.0, 0.4)
    fill('rgba(195,230,255,0.55)')
  }

  // Coach wheels
  drawWheel(ctx, -22, 8.1, 3.2)
  drawWheel(ctx, -11, 8.1, 3.2)

  // ---- LOCOMOTIVE ENGINE (🚂) ----
  // Cowcatcher (gold/amber angled guard at front)
  ctx.beginPath()
  ctx.moveTo(20.6, 2.6)
  ctx.lineTo(26.2, 8.2)
  ctx.lineTo(20.0, 8.2)
  ctx.closePath()
  fill('#ffba26')
  ctx.strokeStyle = '#c26b00'
  ctx.lineWidth = 0.7
  ctx.stroke()

  // Dark locomotive chassis
  roundRect(ctx, -0.6, 4.4, 22.2, 3.2, 1.0)
  fill('#16263a')

  // Red/crimson engine fire-box accent stripe on lower chassis
  roundRect(ctx, 0.0, 4.7, 21.2, 1.4, 0.5)
  fill('#e03b2f')

  // Chimney / smokestack
  roundRect(ctx, 13.7, -10.6, 4.4, 6.2, 1.0)
  fill('#18293f')
  roundRect(ctx, 12.9, -11.8, 6.0, 2.1, 0.9)
  fill('#d83b2d')

  // Boiler / front hood (category color)
  roundRect(ctx, 8.8, -4.6, 12.6, 9.6, 2.2)
  fill(paint)

  // Glossy boiler highlight + brass band
  roundRect(ctx, 9.2, -3.8, 11.4, 2.2, 0.9)
  fill('rgba(255,255,255,0.28)')
  roundRect(ctx, 12.6, -4.6, 1.4, 9.4, 0.4)
  fill('#ffd15c')
  roundRect(ctx, 17.6, -4.6, 1.3, 9.4, 0.4)
  fill('#ffd15c')

  // Glowing front round headlamp
  ctx.beginPath()
  ctx.arc(21.4, -0.2, 2.35, 0, Math.PI * 2)
  fill('#23354c')
  ctx.beginPath()
  ctx.arc(21.7, -0.2, 1.55, 0, Math.PI * 2)
  fill('#fff6a8')

  // Engineer Cab (bold dark-navy + red roof like 🚂🚒)
  roundRect(ctx, -0.6, -9.2, 10.6, 14.2, 2.0)
  fill('#d83b2d')

  // Cab roof overhang
  roundRect(ctx, -1.8, -11.2, 12.8, 2.8, 1.4)
  fill('#18293f')

  // Cab window
  roundRect(ctx, 2.1, -6.8, 5.8, 5.2, 1.2)
  fill('#0e233d')
  roundRect(ctx, 2.7, -6.2, 2.0, 2.6, 0.5)
  fill('rgba(195,230,255,0.62)')

  // Locomotive wheels (big driver + medium front/pilot wheels)
  drawWheel(ctx, 3.6, 7.9, 3.9)
  drawWheel(ctx, 12.2, 8.1, 3.2)
  drawWheel(ctx, 18.8, 8.2, 2.9)

  // Connecting side rod linking the engine wheels
  roundRect(ctx, 3.4, 7.5, 15.6, 1.3, 0.6)
  fill('#ffcf4a')
}

export function trainMarker(group: number, heading: number) {
  // Normalize heading into 5-degree steps matching existing cache layout
  const step = ((Math.round(heading / 5) % 72) + 72) % 72
  const key = group * 72 + step
  const saved = cache.get(key)
  if (saved) return saved

  const size = 168
  const tile = document.createElement('canvas')
  tile.width = tile.height = size
  const ctx = tile.getContext('2d')!
  const paint = groups[group].color

  // Convert compass bearing (0=N, 90=E, 180=S, 270=W) into upright side view:
  // Face right when heading east (0..180), flip horizontally when heading west.
  const deg = step * 5
  const facingLeft = deg > 180 && deg < 360
  const tilt = facingLeft
    ? ((deg - 270) / 90) * 0.22 // gentle ±12.6° pitch
    : ((deg - 90) / 90) * 0.22

  const body = document.createElement('canvas')
  body.width = body.height = size
  const b = body.getContext('2d')!
  b.save()
  b.translate(size / 2, size / 2 + 8)
  b.scale(facingLeft ? -2.75 : 2.75, 2.75)
  b.rotate(facingLeft ? -tilt : tilt)

  drawTrainShape(b, paint, true)
  drawTrainShape(b, paint, false)

  b.restore()

  // Fixed soft drop shadow underneath
  ctx.shadowColor = 'rgba(10, 28, 52, 0.45)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 4
  ctx.drawImage(body, 0, 0)

  if (cache.size > 224) cache.delete(cache.keys().next().value!)
  cache.set(key, tile)
  return tile
}
