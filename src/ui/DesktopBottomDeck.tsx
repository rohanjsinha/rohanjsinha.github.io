import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Gauge,
  LoaderCircle,
  LocateFixed,
  MapPinPlus,
  Radio,
  RefreshCw,
  Route,
  Shuffle,
} from 'lucide-react'
import { groups, name, numberFormat, point } from '../core/catalog'
import { km } from '../core/geometry'
import { lokoApi } from '../core/lokoTools'
import { speedText, type Run } from '../core/motion'
import { clock } from '../core/time'
import { resolveTrainLivery } from './CoachStrip2D'
import { useApp } from './controller'

const DECK_GROUPS = [0, 1, 2, 3, 4, 5, 6, 7] as const
const REFRESH_MS = 5 * 60 * 1000 // 5 minutes auto-refresh without page reload
const RANGE_OPTIONS = [10, 20, 30, 40, 50] as const
const QUICK_STATIONS = ['PNBE', 'ARA', 'NDLS', 'BVI', 'HWH', 'SBC'] as const

type CategoryTop = {
  group: number
  run: Run
}

type SideTab = 'speed' | 'tower'

function pickTopByCategory(runs: Run[]): CategoryTop[] {
  const out: CategoryTop[] = []
  for (const g of DECK_GROUPS) {
    const inGroup = runs.filter((r) => r.train.group === g)
    if (!inGroup.length) continue
    const moving = inGroup.filter((r) => !r.halt && r.speedKnown && r.speed > 0)
    const pool = moving.length ? moving : inGroup
    let best = pool[0]
    for (let i = 1; i < pool.length; i++) {
      const cur = pool[i]
      const bestSpeed = best.speedKnown ? best.speed : -1
      const curSpeed = cur.speedKnown ? cur.speed : -1
      if (
        curSpeed > bestSpeed ||
        (curSpeed === bestSpeed && (cur.fix?.delay ?? 0) < (best.fix?.delay ?? 0))
      ) {
        best = cur
      }
    }
    out.push({ group: g, run: best })
  }
  return out
}

function topSignature(items: CategoryTop[]): string {
  return items
    .map(
      (i) =>
        `${i.group}:${i.run.train.num}:${i.run.speedKnown ? Math.round(i.run.speed) : -1}:${i.run.fix?.delay ?? 0}`,
    )
    .join('|')
}

function readTowerCoords(res: unknown): { lat: number; lon: number } | undefined {
  if (!res || typeof res !== 'object') return undefined
  const o = res as Record<string, unknown>
  const nested = (o.data ?? o.cell ?? o.location ?? o) as Record<string, unknown>
  const lat = Number(nested.lat ?? nested.latitude)
  const lon = Number(nested.lon ?? nested.lng ?? nested.longitude)
  if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180)
    return { lat, lon }
  return undefined
}

export function DesktopBottomDeck({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  const a = useApp()
  const runsRef = useRef<Run[]>(a.runs)
  runsRef.current = a.runs

  const [activeTab, setActiveTab] = useState<SideTab>('speed')
  const [snapshot, setSnapshot] = useState<{ items: CategoryTop[]; updatedAt: number }>(() => ({
    items: pickTopByCategory(a.runs),
    updatedAt: a.now,
  }))
  const sigRef = useRef<string>(topSignature(snapshot.items))

  // Tower Nearby state
  const [showTowerForm, setShowTowerForm] = useState(false)
  const [mcc, setMcc] = useState('404')
  const [mnc, setMnc] = useState('45')
  const [lac, setLac] = useState('')
  const [cid, setCid] = useState('')
  const [towerBusy, setTowerBusy] = useState(false)
  const [towerErr, setTowerErr] = useState('')

  const refreshTopSpeeds = useCallback(() => {
    const next = pickTopByCategory(runsRef.current)
    sigRef.current = topSignature(next)
    setSnapshot({
      items: next,
      updatedAt: Date.now(),
    })
  }, [])

  // Live refresh whenever the top-speed train list changes (new fastest train, speed/delay change)
  useEffect(() => {
    if (!a.runs.length) return
    const next = pickTopByCategory(a.runs)
    const nextSig = topSignature(next)
    if (nextSig !== sigRef.current) {
      sigRef.current = nextSig
      setSnapshot({
        items: next,
        updatedAt: Date.now(),
      })
    }
  }, [a.runs])

  // Also keep a 5-minute periodic refresh cycle without reloading the page
  useEffect(() => {
    const id = window.setInterval(refreshTopSpeeds, REFRESH_MS)
    return () => window.clearInterval(id)
  }, [refreshTopSpeeds])

  const nearbyTrains = useMemo(() => {
    if (!a.mark) return []
    return a.all
      .map((r) => ({ r, d: km(a.mark!, r.position) }))
      .filter((v) => v.d <= a.radius)
      .sort((x, y) => x.d - y.d)
  }, [a.mark, a.all, a.radius])

  async function lookupCellTower() {
    setTowerErr('')
    const m1 = Number(mcc.trim()),
      m2 = Number(mnc.trim()),
      l1 = Number(lac.trim()),
      c1 = Number(cid.trim())
    if (
      !Number.isFinite(m1) ||
      !Number.isFinite(m2) ||
      !lac.trim() ||
      !cid.trim() ||
      !Number.isFinite(l1) ||
      !Number.isFinite(c1)
    ) {
      setTowerErr('Enter valid numeric MCC, MNC, LAC & CID.')
      return
    }
    setTowerBusy(true)
    try {
      const res = await lokoApi.cellLookup(m1, m2, l1, c1)
      const coords = readTowerCoords(res)
      if (!coords) {
        setTowerErr('Tower not found. Try GPS or a station.')
        return
      }
      a.pin([coords.lon, coords.lat], `Tower ${l1}/${c1}`)
      a.notify(`Showing trains within ${a.radius} km of cell tower`)
      setShowTowerForm(false)
    } catch {
      setTowerErr('Tower lookup unavailable. Use GPS or station.')
    } finally {
      setTowerBusy(false)
    }
  }

  const heroItem = snapshot.items[0]
  const hero = heroItem?.run
  const heroLivery = hero
    ? resolveTrainLivery(hero.train.cat, hero.train.motionClass, hero.train.name)
    : undefined
  const heroProgress = hero
    ? Math.max(
        6,
        Math.min(94, Math.round((hero.index / Math.max(1, hero.train.stops.length - 1)) * 100)),
      )
    : 0

  function surprise() {
    let rides = a.runs.filter((r) => !r.halt && r.match && r.speedKnown)
    if (!rides.length && !a.tracks) rides = a.runs.filter((r) => !r.halt)
    const ride = rides[Math.floor(Math.random() * rides.length)]
    if (ride) a.select(ride.train, ride.day)
    else a.clearFilters()
  }

  const pinLabel = a.page.kind === 'near' && a.page.label ? a.page.label : 'Pinned location'

  return (
    <section
      className={'desk-deck desk-top-side' + (open ? ' is-open' : ' is-collapsed')}
      aria-label="Top speed and tower nearby trains"
    >
      {/* Panel header: Title + Live status + Refresh + Collapse */}
      <div className="deck-head deck-side-head">
        <div className="deck-side-title">
          <strong>{activeTab === 'speed' ? 'Top Speed' : 'Tower Nearby'}</strong>
          <span
            className="deck-clock"
            title={
              activeTab === 'speed'
                ? 'Live-refreshes when train list changes & every 5 minutes'
                : `Trains within ${a.radius} km of GPS, tower or station`
            }
          >
            <i className={a.clock.live ? 'deck-live-dot is-live' : 'deck-live-dot'} />
            {activeTab === 'speed'
              ? `Live · ${clock(snapshot.updatedAt)}`
              : a.mark
                ? `${nearbyTrains.length} in ${a.radius} km`
                : 'GPS · Cell Tower'}
          </span>
        </div>

        <div className="deck-head-actions">
          {activeTab === 'speed' && (
            <button
              type="button"
              className="deck-collapse-btn"
              onClick={refreshTopSpeeds}
              aria-label="Refresh top speed trains now"
              title="Refresh top-speed list now"
            >
              <RefreshCw size={13} />
            </button>
          )}
          <button
            type="button"
            className="deck-collapse-btn"
            onClick={onToggle}
            aria-expanded={open}
            aria-label={open ? 'Collapse side panel' : 'Expand side panel'}
            title={open ? 'Hide panel' : 'Show panel'}
          >
            {open ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        </div>
      </div>

      {/* Top Tab Switcher: Top Speed (default) | Tower Nearby */}
      {open && (
        <div className="deck-side-tabs" role="tablist" aria-label="Panel view">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'speed'}
            className={'deck-side-tab' + (activeTab === 'speed' ? ' is-active' : '')}
            onClick={() => setActiveTab('speed')}
          >
            <Gauge size={13} />
            <span>Top Speed</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tower'}
            className={'deck-side-tab' + (activeTab === 'tower' ? ' is-active' : '')}
            onClick={() => setActiveTab('tower')}
          >
            <Radio size={13} />
            <span>Tower Nearby</span>
          </button>
        </div>
      )}

      {open && activeTab === 'speed' && (
        <div className="deck-side-body">
          {/* Featured Dark Hero 2D Train Card with blurred train bg */}
          {hero && (
            <button
              type="button"
              className="deck-hero deck-side-hero has-bg-img"
              onClick={() => a.select(hero.train, hero.day)}
            >
              {heroLivery?.pngKey && (
                <span className="deck-hero-bg" aria-hidden="true">
                  <img src={`/sprites2d/${heroLivery.pngKey}_engine.png`} alt="" />
                </span>
              )}
              <div className="deck-hero-top">
                <span className="deck-hero-num">{hero.train.num}</span>
                <span className="deck-hero-speed">
                  <i
                    className={
                      'deck-live-dot' +
                      (hero.fix?.delay && hero.fix.delay > 0
                        ? ' is-late'
                        : a.clock.live
                          ? ' is-live'
                          : '')
                    }
                  />
                  {speedText(hero)} ·{' '}
                  {hero.fix?.delay && hero.fix.delay > 0 ? `+${hero.fix.delay}m` : 'On time'}
                </span>
              </div>
              <strong className="deck-hero-name">{hero.train.name}</strong>
              {heroLivery?.pngKey && (
                <div className="deck-hero-art" aria-hidden="true">
                  <img
                    src={`/sprites2d/${heroLivery.pngKey}_coach.png`}
                    alt=""
                    className="deck-art-coach"
                  />
                  <img
                    src={`/sprites2d/${heroLivery.pngKey}_engine.png`}
                    alt=""
                    className="deck-art-engine"
                  />
                </div>
              )}
              <div className="deck-hero-progress">
                <b>{hero.train.stops[0]?.[0] || hero.train.from}</b>
                <div className="deck-track">
                  <span style={{ width: heroProgress + '%' }} />
                </div>
                <b>{hero.train.stops[hero.train.stops.length - 1]?.[0] || hero.train.to}</b>
              </div>
            </button>
          )}

          {/* Vertical scrollable Top-Speed-Per-Category List (all 8 categories) */}
          <div className="deck-side-list" role="list" aria-label="Fastest train in each category">
            {snapshot.items.map(({ group, run: r }) => {
              const info = groups[group]
              const late = !!r.fix?.delay && r.fix.delay > 0
              const color = info?.color || '#0b63e5'
              const livery = resolveTrainLivery(r.train.cat, r.train.motionClass, r.train.name)
              return (
                <button
                  key={group}
                  type="button"
                  role="listitem"
                  className="deck-side-row has-bg-img"
                  onClick={() => a.select(r.train, r.day)}
                >
                  {livery?.pngKey && (
                    <span className="deck-row-bg" aria-hidden="true">
                      <img src={`/sprites2d/${livery.pngKey}_engine.png`} alt="" />
                    </span>
                  )}
                  <div className="deck-row-content">
                    <div className="deck-side-row-top">
                      <span className="deck-cat-label">
                        <i style={{ background: color }} />
                        <span>{info?.name}</span>
                      </span>
                      <span
                        className={late ? 'deck-badge is-late' : 'deck-badge is-ok'}
                        title={
                          late
                            ? `${r.fix?.delay} min late · ${speedText(r)} km/h`
                            : `On time · ${speedText(r)} km/h`
                        }
                      >
                        {late ? `${speedText(r)} · +${r.fix?.delay}m` : `${speedText(r)} km/h`}
                      </span>
                    </div>
                    <div className="deck-side-row-main">
                      <span
                        className="deck-card-num"
                        style={{
                          color: `color-mix(in srgb, ${color} 80%, var(--ink))`,
                          background: `color-mix(in srgb, ${color} 16%, transparent)`,
                        }}
                      >
                        {r.train.num}
                      </span>
                      <strong>{r.train.name}</strong>
                    </div>
                    <small>
                      {r.train.from} → {r.train.to}
                    </small>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Compact footer: Routes & Surprise + live count */}
          <div className="deck-side-foot">
            <div className="deck-side-actions">
              <button
                type="button"
                className="deck-action-btn"
                title="Trains between stations"
                onClick={() => a.navigate({ kind: 'between' })}
              >
                <Route size={13} />
                Routes
              </button>
              <button type="button" className="deck-action-btn" onClick={surprise}>
                <Shuffle size={13} />
                Surprise
              </button>
            </div>
            <div className="deck-side-count">{numberFormat(a.runs.length)} trains live</div>
          </div>
        </div>
      )}

      {open && activeTab === 'tower' && (
        <div className="deck-side-body">
          {/* Range picker */}
          <div className="deck-tower-ranges" role="group" aria-label="Nearby radius">
            {RANGE_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                className={'deck-range-chip' + (a.radius === r ? ' is-active' : '')}
                onClick={() => a.setRadius(r)}
              >
                {r}km
              </button>
            ))}
          </div>

          {/* GPS / Cell Tower / Pin actions */}
          <div className="deck-tower-actions">
            <button
              type="button"
              className="deck-tower-btn is-primary"
              disabled={a.locating}
              onClick={() => a.locate()}
            >
              {a.locating ? <LoaderCircle className="spin" size={13} /> : <LocateFixed size={13} />}
              {a.locating ? 'Locating…' : 'Use GPS'}
            </button>
            <button
              type="button"
              className={'deck-tower-btn' + (showTowerForm ? ' is-active' : '')}
              onClick={() => setShowTowerForm((v) => !v)}
            >
              <Radio size={13} />
              Cell Tower
            </button>
            <button
              type="button"
              className="deck-tower-btn is-icon"
              onClick={a.drop}
              title="Pick a point on the map"
              aria-label="Pick a point on the map"
            >
              <MapPinPlus size={14} />
            </button>
          </div>

          {/* Optional Cell Tower ID lookup form */}
          {showTowerForm && (
            <div className="deck-tower-form">
              <div className="deck-tower-grid">
                <input
                  inputMode="numeric"
                  placeholder="MCC (404)"
                  value={mcc}
                  onChange={(e) => setMcc(e.target.value)}
                />
                <input
                  inputMode="numeric"
                  placeholder="MNC (45)"
                  value={mnc}
                  onChange={(e) => setMnc(e.target.value)}
                />
                <input
                  inputMode="numeric"
                  placeholder="LAC / TAC"
                  value={lac}
                  onChange={(e) => setLac(e.target.value)}
                />
                <input
                  inputMode="numeric"
                  placeholder="Cell ID"
                  value={cid}
                  onChange={(e) => setCid(e.target.value)}
                />
              </div>
              {towerErr && <p className="deck-tower-err">{towerErr}</p>}
              <button
                type="button"
                className="deck-tower-btn is-primary is-wide"
                disabled={towerBusy}
                onClick={() => void lookupCellTower()}
              >
                {towerBusy ? <LoaderCircle className="spin" size={13} /> : <Radio size={13} />}
                {towerBusy ? 'Locating tower…' : 'Locate via Cell Tower'}
              </button>
            </div>
          )}

          {/* Quick station chips */}
          <div className="deck-tower-stations" aria-label="Quick stations">
            {QUICK_STATIONS.map((code) => (
              <button
                key={code}
                type="button"
                className="deck-stn-chip"
                onClick={() => a.pin(point(code), name(code))}
              >
                {code}
              </button>
            ))}
          </div>

          {/* Nearby trains list */}
          <div className="deck-side-list" role="list" aria-label="Nearby running trains">
            {!a.mark ? (
              <div className="deck-tower-empty">
                <Radio size={20} />
                <strong>Find nearby trains</strong>
                <span>Use GPS, enter a Cell Tower ID, or pick a station above to list live trains within {a.radius} km.</span>
              </div>
            ) : nearbyTrains.length === 0 ? (
              <div className="deck-tower-empty">
                <strong>No trains within {a.radius} km</strong>
                <span>Of {pinLabel}. Try widening the radius or choosing another station.</span>
              </div>
            ) : (
              nearbyTrains.slice(0, 20).map(({ r, d }) => {
                const info = groups[r.train.group]
                const color = info?.color || '#0b63e5'
                const livery = resolveTrainLivery(r.train.cat, r.train.motionClass, r.train.name)
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="listitem"
                    className="deck-side-row has-bg-img"
                    onClick={() => a.select(r.train, r.day)}
                  >
                    {livery?.pngKey && (
                      <span className="deck-row-bg" aria-hidden="true">
                        <img src={`/sprites2d/${livery.pngKey}_engine.png`} alt="" />
                      </span>
                    )}
                    <div className="deck-row-content">
                      <div className="deck-side-row-top">
                        <span className="deck-cat-label">
                          <i style={{ background: color }} />
                          <span>{info?.name}</span>
                        </span>
                        <span className="deck-badge is-ok">{d.toFixed(1)} km</span>
                      </div>
                      <div className="deck-side-row-main">
                        <span
                          className="deck-card-num"
                          style={{
                            color: `color-mix(in srgb, ${color} 80%, var(--ink))`,
                            background: `color-mix(in srgb, ${color} 16%, transparent)`,
                          }}
                        >
                          {r.train.num}
                        </span>
                        <strong>{r.train.name}</strong>
                      </div>
                      <small>
                        {r.train.from} → {r.train.to} · {speedText(r)}
                      </small>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          <div className="deck-side-foot">
            <div className="deck-side-actions">
              {a.mark ? (
                <button
                  type="button"
                  className="deck-action-btn"
                  onClick={() => a.setOnlyNearby(!a.onlyNearby)}
                >
                  {a.onlyNearby ? `Only ${a.radius} km` : 'All India'}
                </button>
              ) : (
                <button
                  type="button"
                  className="deck-action-btn"
                  onClick={() => setActiveTab('speed')}
                >
                  <Gauge size={13} />
                  Top Speed
                </button>
              )}
            </div>
            <div className="deck-side-count">
              {a.mark ? pinLabel : `${numberFormat(a.runs.length)} live`}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
