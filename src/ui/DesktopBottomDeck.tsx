import { useMemo } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Landmark,
  Route,
  Shuffle,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { groups, numberFormat } from '../core/catalog'
import { highlights } from '../core/explore'
import { speedText } from '../core/motion'
import { clock } from '../core/time'
import { resolveTrainLivery } from './CoachStrip2D'
import { useApp } from './controller'

const DECK_GROUPS = [0, 1, 2, 3, 4, 5, 6, 7] as const

export function DesktopBottomDeck({
  open,
  onToggle,
}: {
  open: boolean
  onToggle: () => void
}) {
  const a = useApp()
  const list = useMemo(() => highlights(a.runs).slice(0, 5), [a.runs])
  const hero = list[0]
  const others = list.slice(1, 4)
  const heroLivery = hero
    ? resolveTrainLivery(hero.train.cat, hero.train.motionClass, hero.train.name)
    : undefined
  const heroProgress = hero
    ? Math.max(6, Math.min(94, Math.round((hero.index / Math.max(1, hero.train.stops.length - 1)) * 100)))
    : 0

  function surprise() {
    let rides = a.runs.filter((r) => !r.halt && r.match && r.speedKnown)
    if (!rides.length && !a.tracks) rides = a.runs.filter((r) => !r.halt)
    const ride = rides[Math.floor(Math.random() * rides.length)]
    if (ride) a.select(ride.train, ride.day)
    else a.clearFilters()
  }

  return (
    <section
      className={'desk-deck' + (open ? ' is-open' : ' is-collapsed')}
      aria-label="Live trains deck"
    >
      {/* Deck header strip: Category chips + Between stations CTA + Surprise + Collapse */}
      <div className="deck-head">
        <div className="deck-cats" role="group" aria-label="Filter by train type">
          <button
            type="button"
            className={!a.filtered ? 'is-active' : ''}
            onClick={() => a.clearFilters()}
          >
            All · {numberFormat(a.runs.length)}
          </button>
          {DECK_GROUPS.map((g) => {
            const info = groups[g]
            const active = a.allowed.length === 1 && a.allowed[0] === g
            return (
              <button
                key={g}
                type="button"
                className={active ? 'is-active' : ''}
                onClick={() => a.toggleGroup(g)}
              >
                <i style={{ background: info.color }} />
                {info.name}
              </button>
            )
          })}
        </div>

        <div className="deck-head-actions">
          <span className="deck-clock">
            <i className={a.clock.live ? 'deck-live-dot is-live' : 'deck-live-dot'} />
            {clock(a.now)} IST
          </span>
          <button
            type="button"
            className="deck-action-btn"
            onClick={() => a.navigate({ kind: 'between' })}
          >
            <Route size={13} />
            Between stations
          </button>
          <button type="button" className="deck-action-btn" onClick={surprise}>
            <Shuffle size={13} />
            Surprise
          </button>
          <button
            type="button"
            className="deck-collapse-btn"
            onClick={onToggle}
            aria-label={open ? 'Collapse live deck' : 'Expand live deck'}
            title={open ? 'Hide live deck (Full map)' : 'Show live deck'}
          >
            {open ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
        </div>
      </div>

      {/* Horizontal cards row */}
      {open && (
        <div className="deck-body">
          {/* Featured Dark Navy Hero 2D Train Card */}
          {hero && (
            <button
              type="button"
              className="deck-hero"
              onClick={() => a.select(hero.train, hero.day)}
            >
              <div className="deck-hero-top">
                <span className="deck-hero-num">{hero.train.num}</span>
                <span className="deck-hero-speed">
                  <i className="deck-live-dot is-live" />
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

          {/* Side-by-side Live Train Cards */}
          <div className="deck-trains">
            {others.map((r) => {
              const late = !!r.fix?.delay && r.fix.delay > 0
              const color = groups[r.train.group]?.color || '#0b63e5'
              return (
                <button
                  key={r.id}
                  type="button"
                  className="deck-train-card"
                  onClick={() => a.select(r.train, r.day)}
                >
                  <div className="deck-card-top">
                    <span className="deck-card-num" style={{ color, background: color + '18' }}>
                      {r.train.num}
                    </span>
                    <span className={late ? 'deck-badge is-late' : 'deck-badge is-ok'}>
                      {late ? `+${r.fix?.delay}m` : speedText(r)}
                    </span>
                  </div>
                  <strong>{r.train.name}</strong>
                  <small>
                    {r.train.from} → {r.train.to}
                  </small>
                </button>
              )
            })}
          </div>

          {/* Compact 2x2 Quick Jump Grid */}
          <div className="deck-quick">
            <button
              type="button"
              onClick={() => a.navigate({ kind: 'rank', sort: 'speed' }, { snap: 'full' })}
            >
              <TrendingUp size={14} />
              <span>Fastest</span>
            </button>
            <button
              type="button"
              onClick={() => a.navigate({ kind: 'rank', sort: 'distance' }, { snap: 'full' })}
            >
              <Route size={14} />
              <span>Longest</span>
            </button>
            <button
              type="button"
              onClick={() => a.navigate({ kind: 'rank', sort: 'busy' }, { snap: 'full' })}
            >
              <Landmark size={14} />
              <span>Busy stns</span>
            </button>
            <button
              type="button"
              onClick={() => a.navigate({ kind: 'rank', sort: 'special' }, { snap: 'full' })}
            >
              <Sparkles size={14} />
              <span>Special</span>
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
