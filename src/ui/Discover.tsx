import { useMemo, useState, useEffect } from 'react'
import {
  Activity,
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  Compass,
  Landmark,
  LocateFixed,
  Route,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Tickets,
} from 'lucide-react'
import { PhotoArchive } from './Photos'
import { groups, numbered, numberFormat } from '../core/catalog'
import { highlights } from '../core/explore'
import { speedText } from '../core/motion'
import { clock } from '../core/time'
import { resolveTrainLivery } from './CoachStrip2D'
import { useApp } from './controller'
import { Heading, Hint, Row, StationRow, More } from './common'
import { Cities } from './Search'
import { Posters } from './ExploreIndia'
import { Nearby } from './Nearby'
import { DailyPhoto } from './Mystery'
import { PassportLink } from './Passport'

export function Nav() {
  const a = useApp()
  return (
    <nav className="tabs main-tabs">
      {(
        [
          ['explore', Compass, 'Explore'],
          ['near', LocateFixed, 'Nearby'],
          ['saved', Bookmark, 'Saved'],
        ] as const
      ).map(([tab, Icon, title]) => (
        <button
          key={tab}
          className={a.page.kind === tab ? 'chosen' : ''}
          aria-pressed={a.page.kind === tab}
          onClick={() => a.choose({ kind: tab })}
        >
          <Icon size={16} />
          {title}
        </button>
      ))}
    </nav>
  )
}

function Explore() {
  const a = useApp()
  const [limit, setLimit] = useState(8)
  useEffect(() => setLimit(8), [a.allowed, a.cat, a.onlyMoving, a.speed])
  const list = useMemo(() => {
    if (!a.filtered) return highlights(a.runs).slice(0, 5)
    return [...a.runs].sort((x, y) => x.train.num.localeCompare(y.train.num) || x.day - y.day)
  }, [a.runs, a.filtered])
  function surprise() {
    let rides = a.runs.filter((r) => !r.halt && r.match && r.speedKnown)
    if (!rides.length && !a.tracks) rides = a.runs.filter((r) => !r.halt)
    const ride = rides[Math.floor(Math.random() * rides.length)]
    if (ride) a.select(ride.train, ride.day)
    else a.clearFilters()
  }
  const hero = !a.small && !a.filtered ? list[0] : undefined
  const heroLivery = hero
    ? resolveTrainLivery(hero.train.cat, hero.train.motionClass, hero.train.name)
    : undefined
  const heroProgress = hero
    ? Math.max(6, Math.min(94, Math.round((hero.index / Math.max(1, hero.train.stops.length - 1)) * 100)))
    : 0
  const istHour = new Date(a.now + 330 * 60 * 1000).getUTCHours()
  const greeting = istHour < 12 ? 'Good morning' : istHour < 17 ? 'Good afternoon' : 'Good evening'
  return (
    <>
      {!a.small && !a.filtered && (
        <section className="ed-panel" aria-label="TrainNow overview">
          <div className="ed-head">
            <h1>{greeting}</h1>
            <p>
              <i className={a.clock.live ? 'ed-dot is-live' : 'ed-dot'} />
              India · {numberFormat(a.runs.length)} trains in motion · {clock(a.now)} IST
            </p>
          </div>

          <div className="ed-search-row">
            <button
              type="button"
              className="ed-search-pill"
              onClick={() => a.find()}
              aria-label="Search train number, station, or route"
            >
              <Search size={15} />
              <span>Search train, station…</span>
            </button>
            <button
              type="button"
              className="ed-filter-btn"
              onClick={() => a.show('filters')}
              title="Filters"
              aria-label="Filters"
            >
              <SlidersHorizontal size={15} />
            </button>
          </div>

          <div className="ed-pills" role="tablist" aria-label="Quick sections">
            <button
              type="button"
              className="ed-pill is-active"
              onClick={() => a.choose({ kind: 'explore' })}
            >
              Explore
            </button>
            <button
              type="button"
              className="ed-pill"
              onClick={() => a.choose({ kind: 'near' })}
            >
              Nearby
            </button>
            <button type="button" className="ed-pill" onClick={() => a.showDelays()}>
              Delays
            </button>
            <button type="button" className="ed-pill" onClick={a.openPassport}>
              Passport
            </button>
          </div>

          {hero && (
            <button
              type="button"
              className="ed-hero-card"
              onClick={() => a.select(hero.train, hero.day)}
            >
              <div className="ed-hero-top">
                <strong>
                  {hero.train.num} {hero.train.name}
                </strong>
                <span className="ed-status-pill">
                  <i className="ed-dot is-live" />
                  {speedText(hero)} ·{' '}
                  {hero.fix?.delay && hero.fix.delay > 0 ? `+${hero.fix.delay}m` : 'On time'}
                </span>
              </div>

              <div className="ed-train-art" aria-hidden="true">
                {heroLivery?.pngKey && (
                  <>
                    <img
                      src={`/sprites2d/${heroLivery.pngKey}_coach.png`}
                      alt=""
                      className="ed-art-coach"
                    />
                    <img
                      src={`/sprites2d/${heroLivery.pngKey}_engine.png`}
                      alt=""
                      className="ed-art-engine"
                    />
                  </>
                )}
              </div>

              <div className="ed-route-bar">
                <b>{hero.train.stops[0]?.[0] || hero.train.from}</b>
                <div className="ed-track">
                  <span style={{ width: heroProgress + '%' }} />
                  <i style={{ left: heroProgress + '%' }} />
                </div>
                <b>{hero.train.stops[hero.train.stops.length - 1]?.[0] || hero.train.to}</b>
              </div>
              <div className="ed-hero-foot">
                <span className={hero.fix?.delay && hero.fix.delay > 0 ? 'is-late' : 'is-ok'}>
                  {hero.fix?.delay && hero.fix.delay > 0 ? `${hero.fix.delay}m delay` : 'On time'}
                </span>
                <span className="ed-foot-route">
                  · {hero.train.from} → {hero.train.to}
                </span>
              </div>
            </button>
          )}

          {list.length > 1 && (
            <div className="ed-hairlines">
              {list.slice(1, 5).map((r) => {
                const late = !!r.fix?.delay && r.fix.delay > 0
                return (
                  <button
                    key={r.id}
                    type="button"
                    className="ed-line-row"
                    onClick={() => a.select(r.train, r.day)}
                  >
                    <strong>
                      {r.train.num} {r.train.name}
                    </strong>
                    <span className={late ? 'is-late' : 'is-ok'}>
                      {late ? `+${r.fix?.delay}m delay` : `● ${speedText(r)}`}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}
      {!a.filtered && <Posters />}
      {!a.filtered && <DailyPhoto />}
      <Heading
        title={
          a.filtered
            ? a.allowed.length === 1
              ? groups[a.allowed[0]].name
              : 'Matching trains'
            : 'On the move'
        }
      >
        {a.filtered ? (
          <button className="text-btn" onClick={a.clearFilters}>
            Clear filters
          </button>
        ) : (
          <button
            title="Pick a train at random"
            aria-label="Surprise me"
            className="text-btn"
            onClick={surprise}
          >
            <Shuffle size={13} /> Surprise me
          </button>
        )}
      </Heading>
      <div className="rows">
        {list.slice(0, limit).map((r) => (
          <Row key={r.id} r={r} featured />
        ))}
        {!list.length && (
          <Hint
            title="No matching trains"
            action={
              <button className="primary" onClick={a.clearFilters}>
                Show all trains
              </button>
            }
          >
            Try another service type or time.
          </Hint>
        )}
      </div>
      {a.filtered && (
        <More
          count={list.length - limit}
          label={'Show more · ' + numberFormat(list.length - limit) + ' left'}
          onClick={() => setLimit((count) => count + 25)}
        />
      )}
      <Heading title="Around the network" />
      <div className="shortcut-grid">
        {(
          [
            ['speed', 'Fastest now', 'Gauge'],
            ['distance', 'Longest routes', 'Route'],
            ['busy', 'Busy stations', 'Station'],
            ['special', 'Special trains', 'Special'],
          ] as const
        ).map(([sort, label, desc]) => {
          const Icon =
            desc === 'Gauge'
              ? TrendingUp
              : desc === 'Route'
                ? Route
                : desc === 'Special'
                  ? Sparkles
                  : Landmark
          return (
            <button key={sort} onClick={() => a.navigate({ kind: 'rank', sort }, { snap: 'full' })}>
              <Icon size={16} />
              {label}
              <ChevronRight size={13} />
            </button>
          )
        })}
      </div>
      {a.clock.live && (
        <button className="delay-explore" onClick={() => a.show('counts')}>
          <Activity size={17} /> Network updates
          <span>{a.updates.loading ? 'Checking…' : 'Coverage'}</span>
          <ChevronRight size={14} />
        </button>
      )}
      <button className="delay-explore" onClick={() => a.showDelays()}>
        <Activity size={17} /> Station delays
        <span>7-day map</span>
        <ChevronRight size={14} />
      </button>
      <button className="delay-explore" onClick={a.openPassport}>
        <Tickets size={17} /> Rail Passport
        <span>My journeys</span>
        <ChevronRight size={14} />
      </button>
      <PhotoArchive />
      <Heading title="Jump to a city" />
      <Cities />
    </>
  )
}
function Saved() {
  const a = useApp()
  if (!a.saved.length)
    return (
      <Hint
        icon={<Bookmark />}
        title="Keep your favourites here"
        action={
          <button onClick={() => a.find()} className="primary">
            Find a train or station
          </button>
        }
      >
        Tap the bookmark on a train or station to find it here on this device.
      </Hint>
    )
  return (
    <>
      <Heading title="Saved">
        <span className="muted">{a.saved.length}</span>
      </Heading>
      <div className="rows">
        {a.saved.map((id) =>
          id.startsWith('s:') ? (
            <StationRow code={id.slice(2)} key={id} />
          ) : numbered.has(id) ? (
            <Row key={id} train={numbered.get(id)} />
          ) : (
            <button key={id} className="wide-link" onClick={() => a.openId(id)}>
              {id} · Check schedule <ArrowUpRight size={14} />
            </button>
          ),
        )}
      </div>
    </>
  )
}
export function Landing() {
  const a = useApp()
  return a.page.kind === 'near' ? (
    <Nearby />
  ) : a.page.kind === 'saved' ? (
    <>
      <PassportLink />
      <Saved />
    </>
  ) : (
    <Explore />
  )
}
