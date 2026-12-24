import { groups } from './core/catalog'

// Render a pure 3D isometric miniature train (locomotive + coupled passenger
// coach) oriented to the exact track heading, with depth-sorted faces, natural
// directional lighting, and a soft ground shadow — no background circle and no
// sticker/colored border.
const cache = new Map<number, HTMLCanvasElement>()

type V3 = [number, number, number]
type Quad = { pts: V3[]; color: string }

// Convert a #rrggbb color by a brightness multiplier (1 = unchanged)
function shade(hex: string, factor: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)))
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)))
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)))
  return `rgb(${r},${g},${b})`
}

// Helper to emit a 3D axis-aligned box with realistic per-face shading
function addBox(
  quads: Quad[],
  x1: number,
  x2: number,
  y1: number,
  y2: number,
  z1: number,
  z2: number,
  base: string,
  topCol?: string,
  sideCol?: string,
  frontCol?: string,
) {
  const top = topCol ?? shade(base, 1.18)
  const right = sideCol ?? shade(base, 0.88)
  const left = sideCol ?? shade(base, 0.72)
  const front = frontCol ?? shade(base, 1.05)
  const back = shade(base, 0.62)

  // Bottom is hidden by ground shadow; emit 5 visible outer faces
  quads.push(
    { pts: [[x1, y1, z2], [x2, y1, z2], [x2, y2, z2], [x1, y2, z2]], color: top }, // top
    { pts: [[x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2]], color: right }, // +Y side
    { pts: [[x1, y1, z1], [x2, y1, z1], [x2, y1, z2], [x1, y1, z2]], color: left }, // -Y side
    { pts: [[x2, y1, z1], [x2, y2, z1], [x2, y2, z2], [x2, y1, z2]], color: front }, // +X front
    { pts: [[x1, y1, z1], [x1, y2, z1], [x1, y2, z2], [x1, y1, z2]], color: back }, // -X back
  )
}

function buildTrainQuads(paint: string, isVande: boolean): Quad[] {
  const quads: Quad[] = []
  const chassis = '#1b2838'
  const bogie = '#101a26'
  const stripe = '#f5f9ff'
  const roofBase = '#e3eaf2'
  const windowGlass = '#11263f'
  const windowGlint = '#9ac8f0'
  const coupler = '#263648'

  const w = 5.4 // half-width

  // ==================== COUPLED PASSENGER COACH (rear: x -23.5 .. -3.5) ====================
  // Bogies
  addBox(quads, -21.2, -16.2, -w * 0.88, w * 0.88, -1.8, 1.1, bogie)
  addBox(quads, -10.8, -5.8, -w * 0.88, w * 0.88, -1.8, 1.1, bogie)
  // Chassis base
  addBox(quads, -23.5, -3.5, -w, w, 0.2, 1.7, chassis)
  // Lower coach body
  addBox(quads, -23.5, -3.5, -w, w, 1.7, 7.6, paint)
  // Crisp waist stripe (front/back/sides)
  addBox(quads, -23.55, -3.45, -w - 0.08, w + 0.08, 2.3, 3.2, stripe, undefined, stripe, stripe)
  // Roof
  addBox(quads, -23.6, -3.4, -w * 0.96, w * 0.96, 7.6, 8.6, roofBase, '#f3f7fb')
  // Roof AC pods
  addBox(quads, -20.6, -15.6, -2.5, 2.5, 8.6, 9.25, '#8fa2b7', '#c5d3e1')
  addBox(quads, -11.4, -6.4, -2.5, 2.5, 8.6, 9.25, '#8fa2b7', '#c5d3e1')
  // Coach windows on both sides
  for (const wx of [-21.6, -17.4, -13.2, -9.0]) {
    quads.push(
      { pts: [[wx, w + 0.09, 4.1], [wx + 3.0, w + 0.09, 4.1], [wx + 3.0, w + 0.09, 6.4], [wx, w + 0.09, 6.4]], color: windowGlass },
      { pts: [[wx, -w - 0.09, 4.1], [wx + 3.0, -w - 0.09, 4.1], [wx + 3.0, -w - 0.09, 6.4], [wx, -w - 0.09, 6.4]], color: windowGlass },
      // tiny sky reflection strip
      { pts: [[wx + 0.2, w + 0.12, 5.7], [wx + 1.2, w + 0.12, 5.7], [wx + 1.2, w + 0.12, 6.2], [wx + 0.2, w + 0.12, 6.2]], color: windowGlint },
      { pts: [[wx + 0.2, -w - 0.12, 5.7], [wx + 1.2, -w - 0.12, 5.7], [wx + 1.2, -w - 0.12, 6.2], [wx + 0.2, -w - 0.12, 6.2]], color: windowGlint },
    )
  }
  // Rear red tail lights on coach back
  quads.push(
    { pts: [[-23.62, -3.7, 2.1], [-23.62, -2.1, 2.1], [-23.62, -2.1, 3.1], [-23.62, -3.7, 3.1]], color: '#ff493d' },
    { pts: [[-23.62, 2.1, 2.1], [-23.62, 3.7, 2.1], [-23.62, 3.7, 3.1], [-23.62, 2.1, 3.1]], color: '#ff493d' },
  )

  // Flexible gangway coupler between coach & locomotive
  addBox(quads, -3.5, -1.3, -3.4, 3.4, 1.8, 7.1, coupler, '#364a61', '#1a2737', '#1a2737')

  // ==================== 3D LOCOMOTIVE ENGINE (front: x -1.3 .. 21.8) ====================
  // Bogies
  addBox(quads, 1.2, 6.8, -w * 0.88, w * 0.88, -1.8, 1.1, bogie)
  addBox(quads, 11.4, 16.8, -w * 0.88, w * 0.88, -1.8, 1.1, bogie)
  // Chassis & cowcatcher/buffer beam
  addBox(quads, -1.3, 18.8, -w, w, 0.2, 1.7, chassis)
  addBox(quads, 18.6, 20.6, -w * 0.96, w * 0.96, 0.0, 2.0, '#d93d2f', '#ee5544', '#b52e22', '#e04234')

  // Main engine body up to cab front (x -1.3 .. 14.0)
  addBox(quads, -1.3, 14.0, -w, w, 1.7, 8.2, isVande ? '#f4f8fc' : paint)
  // Racing stripe along locomotive sides
  addBox(
    quads,
    -1.35,
    14.05,
    -w - 0.09,
    w + 0.09,
    2.4,
    3.5,
    isVande ? paint : stripe,
    undefined,
    isVande ? paint : stripe,
    isVande ? paint : stripe,
  )

  // Engine side louver vents & cab windows
  for (const wx of [1.2, 5.2]) {
    quads.push(
      { pts: [[wx, w + 0.09, 4.2], [wx + 2.8, w + 0.09, 4.2], [wx + 2.8, w + 0.09, 6.3], [wx, w + 0.09, 6.3]], color: '#1b3149' },
      { pts: [[wx, -w - 0.09, 4.2], [wx + 2.8, -w - 0.09, 4.2], [wx + 2.8, -w - 0.09, 6.3], [wx, -w - 0.09, 6.3]], color: '#1b3149' },
    )
  }
  // Cab side windows
  quads.push(
    { pts: [[10.2, w + 0.09, 4.6], [13.2, w + 0.09, 4.6], [13.2, w + 0.09, 7.0], [10.2, w + 0.09, 7.0]], color: windowGlass },
    { pts: [[10.2, -w - 0.09, 4.6], [13.2, -w - 0.09, 4.6], [13.2, -w - 0.09, 7.0], [10.2, -w - 0.09, 7.0]], color: windowGlass },
  )

  // Locomotive roof & pantograph detail
  addBox(quads, -1.4, 14.0, -w * 0.96, w * 0.96, 8.2, 9.1, isVande ? '#e9eff6' : shade(paint, 1.15))
  // Pantograph base + raised bars
  addBox(quads, 1.8, 6.6, -2.9, 2.9, 9.1, 9.7, '#75889c', '#adbccf')
  addBox(quads, 3.0, 4.2, -3.5, 3.5, 9.7, 10.6, '#d9e3ed', '#ffffff')

  // Sloped 3D aerodynamic nose (x 14.0 .. 22.0)
  const noseCol = isVande ? '#f7faff' : paint
  const noseTop = isVande ? '#ffffff' : shade(paint, 1.24)
  const noseRight = shade(noseCol, 0.9)
  const noseLeft = shade(noseCol, 0.72)
  quads.push(
    // Sloped hood top
    { pts: [[14.0, -w, 8.2], [14.0, w, 8.2], [19.4, w * 0.86, 4.3], [19.4, -w * 0.86, 4.3]], color: noseTop },
    // Front tip bevel
    { pts: [[19.4, -w * 0.86, 4.3], [19.4, w * 0.86, 4.3], [22.0, w * 0.66, 2.0], [22.0, -w * 0.66, 2.0]], color: shade(noseCol, 1.08) },
    // Right sloped cheek (+Y)
    { pts: [[14.0, w, 1.7], [19.4, w * 0.86, 1.7], [22.0, w * 0.66, 2.0], [19.4, w * 0.86, 4.3], [14.0, w, 8.2]], color: noseRight },
    // Left sloped cheek (-Y)
    { pts: [[14.0, -w, 1.7], [19.4, -w * 0.86, 1.7], [22.0, -w * 0.66, 2.0], [19.4, -w * 0.86, 4.3], [14.0, -w, 8.2]], color: noseLeft },
    // Dark slanted front windshield
    { pts: [[14.3, -w * 0.8, 7.9], [14.3, w * 0.8, 7.9], [17.7, w * 0.74, 5.3], [17.7, -w * 0.74, 5.3]], color: windowGlass },
    // Crisp sky glint on windshield
    { pts: [[14.8, -w * 0.55, 7.5], [14.8, w * 0.15, 7.5], [16.5, w * 0.05, 6.2], [16.5, -w * 0.5, 6.2]], color: windowGlint },
  )

  // Nose color band (accent stripe on Vande Bharat, white on others)
  quads.push({
    pts: [[18.6, -w * 0.86, 4.25], [18.6, w * 0.86, 4.25], [19.9, w * 0.8, 3.3], [19.9, -w * 0.8, 3.3]],
    color: isVande ? paint : stripe,
  })

  // Dual glowing front headlights
  for (const hy of [-2.9, 2.9]) {
    quads.push({
      pts: [[19.9, hy - 0.95, 3.4], [19.9, hy + 0.95, 3.4], [21.0, hy + 0.85, 2.5], [21.0, hy - 0.85, 2.5]],
      color: '#fff6b0',
    })
  }

  return quads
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
  const theta = (step * Math.PI) / 36
  const sn = Math.sin(theta)
  const cs = Math.cos(theta)
  const paint = groups[group].color
  const isVande = group === 0

  // Isometric camera rotation + tilt: train forward (+X) points along compass heading
  const project = ([x, y, z]: V3): { sx: number; sy: number; depth: number } => {
    const rx = x * sn + y * cs
    const ry = -x * cs + y * sn
    return {
      sx: rx,
      sy: ry * 0.78 - z * 0.92,
      depth: ry * 0.92 + z * 0.78,
    }
  }

  // First draw soft realistic elliptical ground shadow directly underneath (no border/circle!)
  ctx.save()
  ctx.translate(size / 2, size / 2 + 12)
  ctx.scale(2.65, 2.65)
  ctx.rotate((step * 5 * Math.PI) / 180 - Math.PI / 2)
  ctx.fillStyle = 'rgba(7, 20, 38, 0.30)'
  ctx.beginPath()
  ctx.ellipse(-1, 0, 24.5, 6.6, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(7, 20, 38, 0.18)'
  ctx.beginPath()
  ctx.ellipse(-1, 0, 26.5, 8.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // Build & depth-sort all 3D faces back-to-front (painter's algorithm)
  const quads = buildTrainQuads(paint, isVande)
  const projected = quads
    .map((q) => {
      const pts = q.pts.map(project)
      const avgDepth = pts.reduce((acc, p) => acc + p.depth, 0) / pts.length
      return { pts, color: q.color, avgDepth }
    })
    .sort((a, b) => a.avgDepth - b.avgDepth)

  ctx.save()
  ctx.translate(size / 2, size / 2 + 12)
  ctx.scale(2.65, 2.65)
  ctx.lineJoin = 'round'

  for (const face of projected) {
    ctx.beginPath()
    ctx.moveTo(face.pts[0].sx, face.pts[0].sy)
    for (let i = 1; i < face.pts.length; i++) ctx.lineTo(face.pts[i].sx, face.pts[i].sy)
    ctx.closePath()
    ctx.fillStyle = face.color
    ctx.fill()
    // Hairline same-color stroke prevents subpixel gaps between 3D faces (no border!)
    ctx.strokeStyle = face.color
    ctx.lineWidth = 0.28
    ctx.stroke()
  }

  ctx.restore()

  if (cache.size > 224) cache.delete(cache.keys().next().value!)
  cache.set(key, tile)
  return tile
}
