import { useEffect, useState } from 'react'
import { TrainFront, Users } from 'lucide-react'
import { type Run } from '../core/motion'
import { dayLabel } from '../core/time'
import { stock, coachName, WAP7, classSource } from '../core/fleet'
import { trainAlbum, enginePhotos, frames, coachAlbum } from '../core/photos'
import { AlbumStrip, Cover } from './Photos'
import { checkFormation } from '../core/reports'
import { Heading } from './common'
import { useApp } from './controller'
import { SourceLink, Facts } from './detailParts'
import { SeatMap, coachCodeToClass, type CoachClassCode } from './SeatMap'

const chart = 'https://www.irctc.co.in/online-charts/'

const TICKET_CLASSES = [
  { code: '1A', label: 'First AC', facility: 'Luxury AC · Private lockable cabins & coupes', match: (c: string) => /^H\d|^1A$/i.test(c) },
  { code: '2A', label: 'AC 2 Tier', facility: 'AC sleeper · 2-tier berths with privacy curtains', match: (c: string) => /^A\d|^2A$/i.test(c) },
  { code: '3A', label: 'AC 3 Tier', facility: 'AC sleeper · 3-tier berths with bedding', match: (c: string) => /^B\d|^3A$/i.test(c) },
  { code: '3E', label: 'AC 3 Economy', facility: 'Budget AC sleeper · More berths at lower fare', match: (c: string) => /^M\d|^3E$/i.test(c) },
  { code: 'EC', label: 'Executive Chair Car', facility: 'Premium AC seating · Wide reclining seats', match: (c: string) => /^E[C\d]|^EC$/i.test(c) },
  { code: 'CC', label: 'Chair Car', facility: 'AC seating · Day-journey intercity chairs', match: (c: string) => /^C\d|^CC$/i.test(c) },
  { code: 'SL', label: 'Sleeper', facility: 'Non-AC sleeper · Open ventilated berths', match: (c: string) => /^S\d|^SL$/i.test(c) },
  { code: '2S', label: 'Second Sitting', facility: 'Non-AC seating · Reserved bench/chair seats', match: (c: string) => /^D\d|^2S$/i.test(c) },
  { code: 'GN', label: 'General', facility: 'Unreserved · First-come open seating coach', match: (c: string) => /^(GN|GEN|GS|UR|SLR|EOG)/i.test(c) },
]

export function SeatMapOnly({ r }: { r: Run }) {
  const t = r.train
  const a = useApp()
  const s = stock(t, r.fix)
  const listed = a.formations[t.num]
  const [loading, setLoading] = useState(false)
  const [none, setNone] = useState(false)
  async function check() {
    setLoading(true)
    try {
      const coaches = await checkFormation(t, r.day)
      a.setFormations((prev) => ({ ...prev, [t.num]: coaches }))
      setAutoPicked(false)
    } catch {
      setNone(true)
    } finally {
      setLoading(false)
    }
  }
  const order = s.coaches ?? listed
  const [coach, setCoach] = useState(0)
  const [flip, setFlip] = useState(false)
  const [autoPicked, setAutoPicked] = useState(false)
  const layout = flip ? order?.slice().reverse() : order
  useEffect(() => {
    if (!order?.length || autoPicked) return
    const idx = order.findIndex((c) => {
      const cls = coachCodeToClass(c)
      return cls && cls !== 'GN'
    })
    setCoach(idx >= 0 ? idx : 0)
    setAutoPicked(true)
  }, [order, autoPicked])
  const availableClasses = order
    ?.map((c) => coachCodeToClass(c))
    .filter((x): x is CoachClassCode => !!x)
    .filter((v, i, arr) => arr.indexOf(v) === i)
  const selectedCoachCode = layout?.[coach] ?? order?.[0]
  const coachPosLabel = layout?.length
    ? `${flip ? layout.length - coach : coach + 1}/${layout.length}`
    : undefined
  const defaultClass: CoachClassCode = ['SHT', 'JSH', 'VNDB', 'VNDM', 'TEJ'].includes(t.cat)
    ? 'CC'
    : '3A'
  return (
    <div className="equipment" style={{ paddingTop: 6 }}>
      {!order && !t.regional && t.group !== 7 && (
        <button className="secondary wide" disabled={loading || none} onClick={check}>
          <TrainFront size={15} />
          {loading ? 'Checking formation…' : none ? 'No coach order returned' : 'Check coach order'}
        </button>
      )}
      {layout?.length ? (
        <div className="coachpos-card">
          <div className="coachpos-head">
            <div>
              <strong>
                Coach Position · {t.num} {t.name.split(/\s+/).slice(0, 2).join(' ')}
              </strong>
              <small>
                {listed && !s.coaches ? 'Live order · ' : `Usual order from ${t.from} · `}
                Tap any coach to open its seat map.
              </small>
            </div>
            <button
              type="button"
              className="coachpos-rev"
              onClick={() => {
                setFlip(!flip)
                setCoach(layout.length - 1 - coach)
              }}
            >
              ⇄ Reverse
            </button>
          </div>

          <div className="coachpos-dir">
            <span>{flip ? '◀ Guard / Rear' : '◀ Engine Front'}</span>
            <span>{flip ? 'Engine Front ▶' : 'Guard / Rear ▶'}</span>
          </div>

          <div className="coachpos-track-wrap">
            <div className="coachpos-rail" role="list" aria-label="Train coach position order">
              {!flip && (
                <>
                  <div className="coachpos-car is-engine" title="Locomotive / Engine">
                    <b>ENG</b>
                    <small>LOCO</small>
                    <span className="coachpos-wheels" aria-hidden="true">
                      <i />
                      <i />
                    </span>
                  </div>
                  <span className="coachpos-coupler" aria-hidden="true" />
                </>
              )}
              {layout.map((c, i) => {
                const isEngineCode = /^(ENG|LOCO)$/i.test(c.trim())
                const cls = coachCodeToClass(c)
                const isPantry = /^PC$/i.test(c.trim())
                const accent = isPantry ? 'PC' : cls ?? 'GN'
                const posNum = flip ? layout.length - i : i + 1
                return (
                  <div key={`${c}-${i}`} style={{ display: 'inline-flex', alignItems: 'flex-end' }}>
                    <button
                      type="button"
                      role="listitem"
                      disabled={isEngineCode}
                      aria-pressed={coach === i}
                      title={`${c} · ${coachName(c)} (Position ${posNum})`}
                      onClick={() => setCoach(i)}
                      className={
                        'coachpos-car cp-' +
                        accent +
                        (coach === i ? ' is-active' : '') +
                        (isEngineCode ? ' is-engine' : '')
                      }
                    >
                      <b>{c}</b>
                      <small>#{posNum}</small>
                      <span className="coachpos-wheels" aria-hidden="true">
                        <i />
                        <i />
                      </span>
                    </button>
                    {i < layout.length - 1 && (
                      <span className="coachpos-coupler" aria-hidden="true" />
                    )}
                  </div>
                )
              })}
              {flip && (
                <>
                  <span className="coachpos-coupler" aria-hidden="true" />
                  <div className="coachpos-car is-engine is-flipped" title="Locomotive / Engine">
                    <b>ENG</b>
                    <small>LOCO</small>
                    <span className="coachpos-wheels" aria-hidden="true">
                      <i />
                      <i />
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="coachpos-legend" aria-hidden="true">
            {availableClasses?.includes('1A') && (
              <span>
                <i style={{ background: '#4f46e5' }} />
                1A
              </span>
            )}
            {availableClasses?.includes('2A') && (
              <span>
                <i style={{ background: '#1d4ed8' }} />
                2A
              </span>
            )}
            {availableClasses?.includes('3A') && (
              <span>
                <i style={{ background: '#0284c7' }} />
                3A
              </span>
            )}
            {availableClasses?.includes('3E') && (
              <span>
                <i style={{ background: '#0891b2' }} />
                3E
              </span>
            )}
            {(availableClasses?.includes('EC') || availableClasses?.includes('CC')) && (
              <span>
                <i style={{ background: '#0d9488' }} />
                EC/CC
              </span>
            )}
            {availableClasses?.includes('SL') && (
              <span>
                <i style={{ background: '#16a34a' }} />
                SL
              </span>
            )}
            {availableClasses?.includes('2S') && (
              <span>
                <i style={{ background: '#d97706' }} />
                2S
              </span>
            )}
            {layout.some((c) => /^PC$/i.test(c.trim())) && (
              <span>
                <i style={{ background: '#ea580c' }} />
                PC
              </span>
            )}
            <span>
              <i style={{ background: '#64748b' }} />
              GN/SLR
            </span>
          </div>

          <div className="coachpos-banner">
            <Cover frames={coachAlbum(layout[coach])} small />
            <div className="coachpos-banner-text">
              <strong>Coach {layout[coach]}</strong>
              <small>{coachName(layout[coach])}</small>
            </div>
            <span className="coachpos-pos-pill">
              Pos {flip ? layout.length - coach : coach + 1} / {layout.length}
            </span>
          </div>
        </div>
      ) : null}
      <SeatMap
        activeCoach={selectedCoachCode}
        coachPos={coachPosLabel}
        coachList={layout}
        onSelectCoach={setCoach}
        availableClasses={availableClasses}
        defaultClass={defaultClass}
      />
      {s.style !== 'commuter' && s.style !== 'freight' && (
        <div style={{ marginTop: 14 }}>
          <Heading title="Seats & berths" />
          <p className="lead">
            IRCTC lists vacant reserved berths by coach and segment after charting. Total passengers
            aboard aren’t reported.
          </p>
          <div className="chart-link">
            <Users size={18} />
            <span>
              <b>Train {t.num}</b>
              <small>
                {dayLabel(r.day)} · {t.stops[Math.min(t.stops.length - 2, r.index + 1)][0]}
              </small>
            </span>
            <SourceLink href={chart}>IRCTC charts</SourceLink>
          </div>
          {!order?.length && (
            <SourceLink href={'https://railcore.tech/tools/coach-position/' + t.num}>
              Look up coach positions
            </SourceLink>
          )}
        </div>
      )}
    </div>
  )
}

export function Equipment({ r }: { r: Run }) {
  const t = r.train
  const a = useApp()
  const s = stock(t, r.fix)
  const archive = trainAlbum(t)
  const example = frames('Example engine', enginePhotos)
  const gallery =
    s.title === 'WAP-7'
      ? [...frames('Usual class', enginePhotos.slice(0, 3)), ...archive]
      : s.reference && !archive.length
        ? example
        : archive
  const listed = a.formations[t.num]
  const order = s.coaches ?? listed
  const layout = order
  return (
    <div className="equipment">
      <Heading title={s.title}>
        {(s.cars || order) && <span className="badge">{order?.length || s.cars} coaches</span>}
      </Heading>
      <p className="stock-type">{s.kind}</p>
      {!!gallery.length && <AlbumStrip frames={gallery} />}
      <p className="lead">{s.blurb}</p>
      {s.facts.length > 0 && <Facts facts={s.facts} />}
      {s.reference && (
        <details className="reference">
          <summary>Engine guide · WAP-7</summary>
          {!!archive.length && <AlbumStrip frames={example} />}{' '}
          <p className="note">
            A common passenger locomotive in India. This reference doesn’t identify the engine on
            this run.
          </p>
          <Facts facts={WAP7} />
          <SourceLink href={classSource}>IRFCA class guide</SourceLink>
        </details>
      )}
      {s.source && <SourceLink href={s.source}>{s.sourceName}</SourceLink>}
      {!s.reference && s.title === 'WAP-7' && (
        <SourceLink href={classSource}>IRFCA · Class guide</SourceLink>
      )}
      <div style={{ marginTop: 14 }}>
        <Heading title="Coach types & ticket classes" />
        <p className="note" style={{ marginTop: 0 }}>
          {layout?.length
            ? 'Highlighted classes are present in this train’s coach position.'
            : 'Use “Check coach order” in the Seat map tab to load this train’s coach position and highlight its classes.'}
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: 6,
            marginTop: 8,
          }}
        >
          {TICKET_CLASSES.map((cls) => {
            const present = !!layout?.some((code) => cls.match(code))
            return (
              <div
                key={cls.code}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 11,
                  border: present ? '1px solid var(--blue)' : '1px solid var(--stroke)',
                  background: present ? 'rgba(11, 99, 229, 0.08)' : 'var(--pill)',
                }}
              >
                <b
                  style={{
                    minWidth: 34,
                    textAlign: 'center',
                    padding: '4px 6px',
                    borderRadius: 7,
                    fontSize: 12,
                    fontWeight: 800,
                    background: present ? 'var(--blue)' : 'var(--surface)',
                    color: present ? '#fff' : 'var(--ink)',
                    border: present ? 'none' : '1px solid var(--stroke)',
                  }}
                >
                  {cls.code}
                </b>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>
                    {cls.label}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{cls.facility}</div>
                </div>
                {present && (
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: 'var(--blue)',
                      background: 'var(--surface)',
                      padding: '2px 7px',
                      borderRadius: 999,
                      border: '1px solid rgba(11, 99, 229, 0.3)',
                      flexShrink: 0,
                    }}
                  >
                    On train
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
