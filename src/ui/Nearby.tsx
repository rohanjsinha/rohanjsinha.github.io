import { useMemo, useState } from 'react'
import { LocateFixed, MapPin, MapPinPlus, LoaderCircle, Radio, Filter } from 'lucide-react'
import { name, point } from '../core/catalog'
import { fresh, recentEvent, type Fix } from '../core/motion'
import { km } from '../core/geometry'
import { clock, MIN, relative } from '../core/time'
import { passages, spottingScore, nearestStations } from '../core/explore'
import { useApp } from './controller'
import { Heading, Hint, Row, StationRow, More } from './common'

const RANGE_OPTIONS = [10, 20, 30, 40, 50]

function evidence(fix: Fix | undefined, now: number) {
  if (fix?.network && fresh(fix, now)) return 'Map update · ' + clock(fix.stamp)
  if (fix?.eventStamp && recentEvent(fix, now)) return 'Reported · ' + clock(fix.eventStamp)
  if (fix?.revisedDeparture !== undefined) return 'Rescheduled'
  return undefined
}

export function Nearby() {
  const a = useApp()
  const [which, setWhich] = useState<'earlier' | 'now' | 'later'>('now')
  const [towerBusy, setTowerBusy] = useState(false)
  const [towerErr, setTowerErr] = useState('')
  const p = a.mark
  const timeslot = Math.floor(a.now / (MIN / 4))
  const list = useMemo(
    () => (p ? passages(p, a.radius, a.now, a.fixes, 60, 120) : []),
    [p, a.radius, timeslot, a.fixes, a.tracks],
  )
  const stations = useMemo(() => (p ? nearestStations(p, 3) : []), [p])
  const [limit, setLimit] = useState(12)
  const nearby = p
    ? a.all
        .map((r) => ({ r, d: km(p, r.position) }))
        .filter((v) => v.d <= a.radius)
        .sort((x, y) => x.d - y.d)
    : []

  async function locateByTower() {
    setTowerErr('')
    if (!navigator.geolocation) {
      setTowerErr('Cell tower location unavailable on this device.')
      a.notify('Cell tower location unavailable. Try GPS or pick a station.')
      return
    }
    setTowerBusy(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setTowerBusy(false)
        a.pin([pos.coords.longitude, pos.coords.latitude], 'Cell tower')
        a.notify(`Showing trains within ${a.radius} km of cell tower`)
      },
      () => {
        setTowerBusy(false)
        setTowerErr('Cell tower location unavailable right now. Use GPS or pick a station.')
        a.notify('Cell tower location unavailable. Try GPS or pick a station.')
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 9500 },
    )
  }

  if (!p)
    return (
      <>
        <Heading title="Nearby Tracks (GPS / Tower)" />
        <p className="lead">
          Show <b>only</b> trains running within 10, 20, 30, 40, or 50 km of your GPS location, cell tower, or railway station.
        </p>
        <div className="radius" style={{ marginBottom: 10 }}>
          <span>Range</span>
          <div className="segmented">
            {RANGE_OPTIONS.map((r) => (
              <button
                key={r}
                className={a.radius === r ? 'chosen' : ''}
                onClick={() => a.setRadius(r)}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: a.small ? '1fr' : '1fr 1fr', gap: 8, margin: '10px 0 12px' }}>
          <button
            className="primary wide"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, margin: 0 }}
            disabled={a.locating}
            onClick={() => a.locate()}
          >
            {a.locating ? <LoaderCircle className="spin" size={17} /> : <LocateFixed size={17} />}
            <span>{a.locating ? 'Finding your GPS location' : 'Use GPS location'}</span>
          </button>
          {a.small && (
            <button
              className="secondary wide"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, margin: 0 }}
              disabled={towerBusy}
              onClick={() => void locateByTower()}
            >
              {towerBusy ? <LoaderCircle className="spin" size={17} /> : <Radio size={17} />}
              <span>{towerBusy ? 'Locating cell tower...' : 'Use Cell Tower'}</span>
            </button>
          )}
          {a.small && towerErr && <p className="note" style={{ color: '#d6334a', margin: 0 }}>{towerErr}</p>}
          <button
            className="secondary wide"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, margin: 0 }}
            onClick={a.drop}
          >
            <MapPinPlus size={17} />
            <span>Choose a point on the map</span>
          </button>
        </div>
        <p className="note">Your GPS location stays on this device. Cell tower lookups use Loko API.</p>
        <Heading title="Try a station" />
        <div className="rows">
          {['PNBE', 'NDLS', 'BVI', 'HWH', 'SBC'].map((c) => (
            <StationRow key={c} code={c} action={() => a.pin(point(c), name(c))} />
          ))}
        </div>
      </>
    )
  const filtered = list.filter((v) =>
    which === 'earlier' ? v.until < a.now : which === 'later' ? v.at > a.now : true,
  )
  if (which === 'earlier') filtered.reverse()
  if (which === 'now') filtered.sort((x, y) => spottingScore(x, a.now) - spottingScore(y, a.now))
  const title = a.page.kind === 'near' ? a.page.label : 'Nearby'
  const nextRange = RANGE_OPTIONS.find((r) => r > a.radius)
  return (
    <>
      <Heading title={title || 'Nearby'}>
        <button onClick={a.drop} className="text-btn">
          <MapPinPlus size={14} /> Move pin
        </button>
      </Heading>
      <div className="radius">
        <span>Within</span>
        <div className="segmented">
          {RANGE_OPTIONS.map((r) => (
            <button
              key={r}
              className={a.radius === r ? 'chosen' : ''}
              onClick={() => a.setRadius(r)}
            >
              {r} km
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, margin: '10px 0' }}>
        <button
          className={a.onlyNearby ? 'primary' : 'secondary'}
          style={{
            flex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            minHeight: 36,
            fontSize: 12.5,
            padding: '7px 10px',
            whiteSpace: 'nowrap',
            margin: 0,
          }}
          onClick={() => a.setOnlyNearby(!a.onlyNearby)}
        >
          <Filter size={14} />
          <span>
            {a.onlyNearby ? `Map: Only ${a.radius} km (${nearby.length})` : 'Map: Showing all India'}
          </span>
        </button>
        {a.small && (
          <button
            className="secondary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              minHeight: 36,
              fontSize: 12.5,
              padding: '7px 12px',
              whiteSpace: 'nowrap',
              margin: 0,
            }}
            disabled={towerBusy}
            onClick={() => void locateByTower()}
            title="Locate via Cell Tower"
          >
            {towerBusy ? <LoaderCircle className="spin" size={14} /> : <Radio size={14} />}
            <span>{towerBusy ? 'Locating...' : 'Tower'}</span>
          </button>
        )}
      </div>
      {a.small && towerErr && <p className="note" style={{ color: '#d6334a', margin: '4px 0 0' }}>{towerErr}</p>}
      <div className="segmented full">
        {(
          [
            ['earlier', 'Just passed'],
            ['now', 'Likely matches'],
            ['later', 'Coming up'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            className={key === which ? 'chosen' : ''}
            onClick={() => {
              setWhich(key)
              setLimit(12)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="note">
        Showing running trains within <b>{a.radius} km</b> of {title}. Estimated times at nearest point on each route.
      </p>
      <div className="rows">
        {filtered.slice(0, limit).map((v) => {
          const source = evidence(a.fixes[v.id], a.now)
          return (
            <Row
              key={v.id}
              train={v.t}
              day={v.day}
              meta={relative((v.at - a.now) / MIN)}
              footer={
                <>
                  <span className="crossing">
                    <MapPin size={12} />
                    {v.distance?.toFixed(1)} km from pin · ≈{clock(v.at)}
                  </span>
                  {source && <span className="pass-evidence">{source}</span>}
                </>
              }
            />
          )
        })}
        <More count={filtered.length - limit} onClick={() => setLimit((n) => n + 12)} />
        {!filtered.length && (
          <Hint
            title={a.tracks ? `No close passes within ${a.radius} km` : 'Loading the rail network'}
            action={
              nextRange ? (
                <button className="text-btn" onClick={() => a.setRadius(nextRange)}>
                  Widen to {nextRange} km
                </button>
              ) : undefined
            }
          >
            Increase the range to 30, 40, or 50 km or move the pin nearer a rail line.
          </Hint>
        )}
      </div>
      {nearby.length > 0 && (
        <>
          <Heading title={`Running now (${nearby.length} in ${a.radius} km)`} />
          {nearby.slice(0, 12).map(({ r, d }) => (
            <Row key={r.id} r={r} meta={d.toFixed(1) + ' km away'} art={false} />
          ))}
        </>
      )}
      <Heading title="Closest stations" />
      {stations.map(({ code, distance }) => (
        <StationRow key={code} code={code} meta={distance.toFixed(1) + ' km'} />
      ))}
    </>
  )
}
