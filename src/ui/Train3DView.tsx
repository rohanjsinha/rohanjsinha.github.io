import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ArrowLeft, Eye, Moon, Sun, Sunrise, Sunset } from 'lucide-react'
import { useApp } from './controller'
import './train3d.css'

type TimeOfDay = 'morning' | 'noon' | 'sunset' | 'night'
type CameraPreset = 'aerial' | 'side' | 'bridge' | 'inside'

interface CoachSpec {
  id: string
  cls: 'SL' | '3A' | '2A' | '1A' | 'CC'
  label: string
  fare: number
  free: number
  color: number
  taken: number[]
}

const COACHES: CoachSpec[] = [
  { id: 'S1', cls: 'SL', label: 'Sleeper', fare: 380, free: 10, color: 0x1d4ed8, taken: [2, 5, 8, 11, 14, 16] },
  { id: 'B1', cls: '3A', label: 'AC 3 Tier', fare: 960, free: 8, color: 0x1e40af, taken: [1, 3, 6, 9, 10, 12, 15, 16] },
  { id: 'A1', cls: '2A', label: 'AC 2 Tier', fare: 1420, free: 11, color: 0x2563eb, taken: [4, 7, 13, 14, 15] },
  { id: 'H1', cls: '1A', label: 'First Class', fare: 2450, free: 6, color: 0x0f766e, taken: [1, 2, 5, 6, 9, 10, 11, 12, 13, 14] },
  { id: 'C1', cls: 'CC', label: 'Chair Car', fare: 640, free: 12, color: 0x0284c7, taken: [3, 7, 11, 15] },
]

const SKY_THEMES: Record<
  TimeOfDay,
  { sky: number; fog: number; sun: number; sunIntensity: number; ambient: number; ambientIntensity: number; water: number; windowGlow: number }
> = {
  morning: {
    sky: 0x93c5fd,
    fog: 0xbfdbfe,
    sun: 0xfff3d6,
    sunIntensity: 1.5,
    ambient: 0xdbeafe,
    ambientIntensity: 0.75,
    water: 0x0284c7,
    windowGlow: 0.1,
  },
  noon: {
    sky: 0x38bdf8,
    fog: 0x7dd3fc,
    sun: 0xffffff,
    sunIntensity: 1.9,
    ambient: 0xe0f2fe,
    ambientIntensity: 0.85,
    water: 0x0369a1,
    windowGlow: 0.05,
  },
  sunset: {
    sky: 0xf97316,
    fog: 0xfb923c,
    sun: 0xfdba74,
    sunIntensity: 1.4,
    ambient: 0x7c2d12,
    ambientIntensity: 0.6,
    water: 0x1e3a5f,
    windowGlow: 0.55,
  },
  night: {
    sky: 0x060d1a,
    fog: 0x0b162a,
    sun: 0x93c5fd,
    sunIntensity: 0.45,
    ambient: 0x1e293b,
    ambientIntensity: 0.45,
    water: 0x04111f,
    windowGlow: 1.3,
  },
}

const CAMERA_PRESETS: Record<CameraPreset, { theta: number; phi: number; radius: number; targetX: number; targetY: number }> = {
  aerial: { theta: 0.7, phi: 0.95, radius: 26, targetX: 0, targetY: 1.8 },
  side: { theta: 0.08, phi: 1.35, radius: 22, targetX: 0, targetY: 1.6 },
  bridge: { theta: 1.38, phi: 1.28, radius: 24, targetX: -3, targetY: 1.5 },
  inside: { theta: 0.15, phi: 1.45, radius: 4.6, targetX: 0, targetY: 2.1 },
}

export function Train3DView() {
  const app = useApp()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('noon')
  const [preset, setPreset] = useState<CameraPreset>('aerial')
  const [selectedCoach, setSelectedCoach] = useState<string>('S1')
  const [roofOpen, setRoofOpen] = useState<boolean>(true)
  const [selectedBerth, setSelectedBerth] = useState<number | null>(4)

  const stateRef = useRef({
    timeOfDay,
    preset,
    selectedCoach,
    roofOpen,
  })
  stateRef.current = { timeOfDay, preset, selectedCoach, roofOpen }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 300)

    const ambientLight = new THREE.AmbientLight(0xe0f2fe, 0.85)
    scene.add(ambientLight)

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.9)
    sunLight.position.set(18, 28, 14)
    sunLight.castShadow = true
    sunLight.shadow.mapSize.set(1024, 1024)
    scene.add(sunLight)

    // Ocean water
    const waterGeo = new THREE.PlaneGeometry(240, 240, 48, 48)
    waterGeo.rotateX(-Math.PI / 2)
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0369a1,
      roughness: 0.25,
      metalness: 0.4,
      flatShading: true,
    })
    const water = new THREE.Mesh(waterGeo, waterMat)
    water.receiveShadow = true
    scene.add(water)

    // Long sea bridge
    const bridgeGroup = new THREE.Group()
    const deckGeo = new THREE.BoxGeometry(120, 0.6, 4.4)
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    const deck = new THREE.Mesh(deckGeo, deckMat)
    deck.position.y = 1.1
    deck.receiveShadow = true
    bridgeGroup.add(deck)

    // Rails
    const railMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 })
    for (const zOff of [-0.75, 0.75]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(120, 0.14, 0.12), railMat)
      rail.position.set(0, 1.46, zOff)
      bridgeGroup.add(rail)
    }

    // Bridge piers + foam rings
    const pierGeo = new THREE.CylinderGeometry(0.95, 1.2, 2.2, 12)
    const pierMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
    const foamGeo = new THREE.RingGeometry(1.15, 1.65, 24)
    foamGeo.rotateX(-Math.PI / 2)
    const foamMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })

    for (let x = -48; x <= 48; x += 8) {
      const pier = new THREE.Mesh(pierGeo, pierMat)
      pier.position.set(x, 0.05, 0)
      bridgeGroup.add(pier)

      const foam = new THREE.Mesh(foamGeo, foamMat)
      foam.position.set(x, 0.05, 0)
      bridgeGroup.add(foam)
    }
    scene.add(bridgeGroup)

    // Train group
    const trainGroup = new THREE.Group()
    trainGroup.position.y = 1.52
    scene.add(trainGroup)

    // Locomotive (green & yellow Indian Railways style)
    const locoGroup = new THREE.Group()
    locoGroup.position.x = -17.5
    const locoBody = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 2.4, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.45, metalness: 0.2 }),
    )
    locoBody.position.y = 1.35
    locoBody.castShadow = true
    locoGroup.add(locoBody)

    const locoStripe = new THREE.Mesh(
      new THREE.BoxGeometry(7.24, 0.35, 2.44),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }),
    )
    locoStripe.position.y = 1.15
    locoGroup.add(locoStripe)

    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfef08a,
      emissiveIntensity: 0.8,
    })
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.35, 0.6), headlightMat)
    headlight.position.set(-3.62, 1.55, 0)
    locoGroup.add(headlight)

    trainGroup.add(locoGroup)

    // Coaches
    const coachRoofs = new Map<string, THREE.Mesh>()
    const windowMats: THREE.MeshStandardMaterial[] = []
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.3 })

    COACHES.forEach((spec, idx) => {
      const cx = -9.2 + idx * 7.8
      const coach = new THREE.Group()
      coach.position.x = cx
      coach.userData = { coachId: spec.id }

      const bodyMat = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.45, metalness: 0.15 })
      // Floor
      const floor = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.24, 2.35), bodyMat)
      floor.position.y = 0.28
      floor.castShadow = true
      coach.add(floor)

      // Side walls
      for (const zSide of [-1.1, 1.1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(7.1, 1.75, 0.14), bodyMat)
        wall.position.set(0, 1.25, zSide)
        wall.castShadow = true
        coach.add(wall)
      }

      // Windows
      const winMat = new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        emissive: 0xfde68a,
        emissiveIntensity: 0.1,
        roughness: 0.15,
        metalness: 0.3,
      })
      windowMats.push(winMat)
      for (let w = -2.6; w <= 2.6; w += 1.04) {
        for (const zSide of [-1.18, 1.18]) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 0.04), winMat)
          win.position.set(w, 1.4, zSide)
          coach.add(win)
        }
      }

      // Interior berths
      for (let b = -2.5; b <= 2.5; b += 1.25) {
        const berthMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 })
        const berthL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.75), berthMat)
        berthL.position.set(b, 0.8, -0.62)
        coach.add(berthL)
        const berthR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.75), berthMat)
        berthR.position.set(b, 0.8, 0.62)
        coach.add(berthR)
      }

      // Roof (animates open when selected)
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.22, 2.42),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5, transparent: true, opacity: 1 }),
      )
      roof.position.y = 2.22
      roof.castShadow = true
      coach.add(roof)
      coachRoofs.set(spec.id, roof)

      // Wheels
      for (const wx of [-2.4, -1.6, 1.6, 2.4]) {
        for (const wz of [-0.75, 0.75]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 12), wheelMat)
          wheel.rotation.x = Math.PI / 2
          wheel.position.set(wx, 0.12, wz)
          coach.add(wheel)
        }
      }

      trainGroup.add(coach)
    })

    // Orbit state
    let theta = CAMERA_PRESETS.aerial.theta
    let phi = CAMERA_PRESETS.aerial.phi
    let radius = CAMERA_PRESETS.aerial.radius
    let targetX = CAMERA_PRESETS.aerial.targetX
    let targetY = CAMERA_PRESETS.aerial.targetY
    let dragging = false
    let lastX = 0
    let lastY = 0

    const onPointerDown = (e: PointerEvent) => {
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      theta -= dx * 0.007
      phi = Math.max(0.25, Math.min(1.5, phi - dy * 0.007))
    }
    const onPointerUp = () => {
      dragging = false
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      radius = Math.max(3.5, Math.min(48, radius + e.deltaY * 0.02))
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('wheel', onWheel, { passive: false })

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    let lastPreset = stateRef.current.preset
    let lastCoach = stateRef.current.selectedCoach
    let raf = 0
    const clock = new THREE.Clock()

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Smoothly apply camera preset when changed
      const cur = stateRef.current
      if (cur.preset !== lastPreset || (cur.preset === 'inside' && cur.selectedCoach !== lastCoach)) {
        const p = CAMERA_PRESETS[cur.preset]
        theta = p.theta
        phi = p.phi
        radius = p.radius
        const coachIdx = COACHES.findIndex((c) => c.id === cur.selectedCoach)
        targetX = cur.preset === 'inside' && coachIdx >= 0 ? -9.2 + coachIdx * 7.8 : p.targetX
        targetY = p.targetY
        lastPreset = cur.preset
        lastCoach = cur.selectedCoach
      }

      // Apply sky/time-of-day theme
      const theme = SKY_THEMES[cur.timeOfDay]
      scene.background = new THREE.Color(theme.sky)
      scene.fog = new THREE.FogExp2(theme.fog, 0.011)
      sunLight.color.setHex(theme.sun)
      sunLight.intensity = theme.sunIntensity
      ambientLight.color.setHex(theme.ambient)
      ambientLight.intensity = theme.ambientIntensity
      waterMat.color.setHex(theme.water)
      headlightMat.emissiveIntensity = cur.timeOfDay === 'night' ? 2.2 : cur.timeOfDay === 'sunset' ? 1.2 : 0.4
      for (const wm of windowMats) wm.emissiveIntensity = theme.windowGlow

      // Subtle ocean wave motion
      water.position.y = Math.sin(t * 1.1) * 0.05

      // Animate selected coach roof opening
      coachRoofs.forEach((roof, id) => {
        const shouldOpen = cur.roofOpen && id === cur.selectedCoach
        const targetRoofY = shouldOpen ? 3.55 : 2.22
        const targetOpacity = shouldOpen ? 0.18 : 1
        roof.position.y += (targetRoofY - roof.position.y) * 0.12
        const mat = roof.material as THREE.MeshStandardMaterial
        mat.opacity += (targetOpacity - mat.opacity) * 0.12
      })

      // Update camera position
      camera.position.x = targetX + radius * Math.sin(phi) * Math.sin(theta)
      camera.position.y = targetY + radius * Math.cos(phi)
      camera.position.z = radius * Math.sin(phi) * Math.cos(theta)
      camera.lookAt(targetX, targetY, 0)

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('wheel', onWheel)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
    }
  }, [])

  const activeCoach = COACHES.find((c) => c.id === selectedCoach) ?? COACHES[0]

  return (
    <section className="t3d-root" aria-label="3D Train View">
      <canvas ref={canvasRef} className="t3d-canvas" />

      <div className="t3d-hud-top">
        <div className="t3d-title-card">
          <button type="button" className="t3d-back-btn" onClick={() => app.choose({ kind: 'explore' })}>
            <ArrowLeft size={14} />
            Back to Map
          </button>
          <div>
            <h1>3D Sea Bridge View</h1>
            <p>Drag to orbit · Scroll to zoom · Inspect coaches &amp; berths</p>
          </div>
        </div>

        <div className="t3d-pill-group" role="group" aria-label="Time of day">
          {(
            [
              ['morning', Sunrise, 'Morning'],
              ['noon', Sun, 'Noon'],
              ['sunset', Sunset, 'Sunset'],
              ['night', Moon, 'Night'],
            ] as const
          ).map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              className={'t3d-pill' + (timeOfDay === id ? ' is-active' : '')}
              onClick={() => setTimeOfDay(id)}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>

        <div className="t3d-pill-group" role="group" aria-label="Camera angle">
          {(
            [
              ['aerial', 'Aerial'],
              ['side', 'Side'],
              ['bridge', 'Bridge'],
              ['inside', 'Go Inside'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={'t3d-pill' + (preset === id ? ' is-active' : '')}
              onClick={() => {
                setPreset(id)
                if (id === 'inside') setRoofOpen(true)
              }}
            >
              {id === 'inside' && <Eye size={13} />}
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="t3d-hud-bottom">
        <div className="t3d-deck">
          <div className="t3d-deck-row">
            {COACHES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={'t3d-coach-btn' + (selectedCoach === c.id ? ' is-active' : '')}
                onClick={() => {
                  setSelectedCoach(c.id)
                  setSelectedBerth(null)
                }}
              >
                <span className="t3d-coach-code">
                  {c.id} · {c.cls}
                </span>
                <span className="t3d-coach-meta">
                  {c.free} free · ₹{c.fare}
                </span>
              </button>
            ))}
            <button
              type="button"
              className={'t3d-pill' + (roofOpen ? ' is-active' : '')}
              onClick={() => setRoofOpen((v) => !v)}
            >
              {roofOpen ? 'Roof Open' : 'Open Roof'}
            </button>
          </div>
        </div>

        <div className="t3d-berth-panel">
          <div className="t3d-berth-head">
            <h2>
              Coach {activeCoach.id} ({activeCoach.label})
            </h2>
            <span className="t3d-coach-meta">₹{activeCoach.fare}</span>
          </div>
          <div className="t3d-berth-grid">
            {Array.from({ length: 16 }, (_, i) => i + 1).map((num) => {
              const taken = activeCoach.taken.includes(num)
              const selected = selectedBerth === num
              return (
                <button
                  key={num}
                  type="button"
                  disabled={taken}
                  className={
                    't3d-berth' + (taken ? ' is-taken' : '') + (selected ? ' is-selected' : '')
                  }
                  onClick={() => setSelectedBerth(num)}
                >
                  #{num}
                </button>
              )
            })}
          </div>
          <div className="t3d-berth-foot">
            <span>{selectedBerth ? `Selected Berth #${selectedBerth}` : 'Tap a free berth'}</span>
            <span>{activeCoach.free} available</span>
          </div>
        </div>
      </div>
    </section>
  )
}
