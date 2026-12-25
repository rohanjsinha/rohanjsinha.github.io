import { useEffect, useState } from 'react'
import { TrainFront, Users } from 'lucide-react'
import { type Run } from '../core/motion'
import { dayLabel } from '../core/time'
import { stock, WAP7, classSource } from '../core/fleet'
import { trainAlbum, enginePhotos, frames } from '../core/photos'
import { AlbumStrip } from './Photos'
import { checkFormation } from '../core/reports'
import { Heading } from './common'
import { useApp } from './controller'
import { SourceLink, Facts } from './detailParts'
import { SeatMap, coachCodeToClass, type CoachClassCode } from './SeatMap'
import { CoachStrip2D } from './CoachStrip2D'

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
  { code: 'GN', label: 'General', facility: 'Unreserved · First-come open seating coach', match: (c: string) => /^(GN|GEN|GS|UR)\d*$/i.test(c) },
]

function expectedClassesForTrain(cat?: string, name?: string, style?: string): string[] {
  if (style === 'freight') return []
  const c = (cat || '').toUpperCase()
  const n = (name || '').toUpperCase()
  if (c === 'PEXP' || n.includes('PARCEL')) return []
  if (c === 'VNDS') return ['1A', '2A', '3A']
  if (c === 'VNDB' || c === 'VNDM' || n.includes('VANDE BHARAT')) return ['EC', 'CC']
  if (c === 'TEJ' || n.includes('TEJAS')) {
    return n.includes('RAJDHANI') ? ['1A', '2A', '3A'] : ['EC', 'CC']
  }
  if (c === 'RAJ' || n.includes('RAJDHANI')) return ['1A', '2A', '3A']
  if (c === 'SHT' || n.includes('SHATABDI')) return ['EC', 'CC']
  if (c === 'JSH' || n.includes('JAN SHATABDI')) return ['CC', '2S']
  if (c === 'GBR' || n.includes('GARIB RATH')) return ['3A', 'CC']
  if (n.includes('HUMSAFAR') || n.includes('HAMSAFAR')) return ['3A', 'SL']
  if (c === 'DRNT' || n.includes('DURONTO')) return ['1A', '2A', '3A', 'SL']
  if (c === 'AMTB' || n.includes('AMRIT BHARAT')) return ['SL', 'GN']
  if (style === 'commuter' || c === 'SUB' || c === 'EMU') return ['GN']
  if (c === 'MEMU' || c === 'DMU' || c === 'PAS') return ['2S', 'GN']
  return ['1A', '2A', '3A', '3E', 'SL', '2S', 'GN']
}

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
  const liveClasses = order
    ?.map((c) => coachCodeToClass(c))
    .filter((x): x is CoachClassCode => !!x)
    .filter((v, i, arr) => arr.indexOf(v) === i)
  const fallbackClasses = expectedClassesForTrain(t.cat, t.name, s.style) as CoachClassCode[]
  const availableClasses = liveClasses?.length ? liveClasses : fallbackClasses
  const selectedCoachCode = layout?.[coach] ?? order?.[0]
  const coachPosLabel = layout?.length
    ? `${flip ? layout.length - coach : coach + 1}/${layout.length}`
    : undefined
  const defaultClass: CoachClassCode = availableClasses[0] ?? (
    ['SHT', 'JSH', 'VNDB', 'VNDM', 'TEJ'].includes(t.cat) ? 'CC' : '3A'
  )
  return (
    <div className="equipment" style={{ paddingTop: 6 }}>
      {!order && !t.regional && t.group !== 7 && (
        <button className="secondary wide" disabled={loading || none} onClick={check}>
          <TrainFront size={15} />
          {loading ? 'Checking formation…' : none ? 'No coach order returned' : 'Check coach order'}
        </button>
      )}
      {layout?.length ? (
        <div className="merged-2d-card">
          <CoachStrip2D
            trainNum={t.num}
            trainName={t.name}
            cat={t.cat}
            motionClass={t.motionClass}
            sourceLabel={listed && !s.coaches ? 'Live order' : `Usual order from ${t.from}`}
            layout={layout}
            selectedIdx={coach}
            flip={flip}
            onToggleFlip={() => {
              setFlip(!flip)
              setCoach(layout.length - 1 - coach)
            }}
            onSelectCoach={setCoach}
          />
          <SeatMap
            embedded
            activeCoach={selectedCoachCode}
            coachPos={coachPosLabel}
            coachList={layout}
            onSelectCoach={setCoach}
            availableClasses={availableClasses}
            defaultClass={defaultClass}
          />
        </div>
      ) : (
        <SeatMap
          activeCoach={selectedCoachCode}
          coachPos={coachPosLabel}
          coachList={layout}
          onSelectCoach={setCoach}
          availableClasses={availableClasses}
          defaultClass={defaultClass}
        />
      )}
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
      {(() => {
        const hasOrder = !!layout?.length
        const allowedCodes = hasOrder ? null : expectedClassesForTrain(t.cat, t.name, s.style)
        const visibleClasses = hasOrder
          ? TICKET_CLASSES.filter((cls) => layout!.some((code) => cls.match(code)))
          : TICKET_CLASSES.filter((cls) => allowedCodes!.includes(cls.code))
        if (!visibleClasses.length) return null
        return (
          <div style={{ marginTop: 14 }}>
            <Heading title="Coach types & ticket classes" />
            <p className="note" style={{ marginTop: 0 }}>
              {hasOrder
                ? 'Showing only classes present in this train’s coach position.'
                : 'Typical classes for this train type. Use “Check coach order” in Seat map to verify exact coaches.'}
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: 6,
                marginTop: 8,
              }}
            >
              {visibleClasses.map((cls) => {
                const present = hasOrder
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
        )
      })()}
    </div>
  )
}
