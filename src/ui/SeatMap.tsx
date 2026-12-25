import { useEffect, useMemo, useState } from 'react'
import { DoorOpen, Search } from 'lucide-react'
import './seatmap.css'

export type CoachClassCode = '1A' | '2A' | '3A' | '3E' | 'EC' | 'CC' | 'SL' | '2S' | 'GN'

export function coachCodeToClass(code: string | undefined): CoachClassCode | undefined {
  if (!code) return undefined
  const c = code.trim().toUpperCase()
  if (/^H\d|^1A$|^HA\d/.test(c)) return '1A'
  if (/^A\d|^2A$|^AB\d/.test(c)) return '2A'
  if (/^B\d|^3A$|^BE\d/.test(c)) return '3A'
  if (/^M\d|^3E$/.test(c)) return '3E'
  if (/^EC|^E\d/.test(c)) return 'EC'
  if (/^C\d|^CC$/.test(c)) return 'CC'
  if (/^S\d|^SL$|^SE\d/.test(c)) return 'SL'
  if (/^D\d|^2S$/.test(c)) return '2S'
  if (/^(GN|GEN|GS|UR|SLR|EOG)/.test(c)) return 'GN'
  return undefined
}

type SeatSlot = {
  num: number
  type: 'LB' | 'MB' | 'UB' | 'SL' | 'SU' | 'W' | 'M' | 'A' | 'OPEN'
  label: string
  bay: string
}

type BayRow = {
  id: string
  title: string
  leftTop: SeatSlot[]
  leftBottom?: SeatSlot[]
  rightTop: SeatSlot[]
  rightBottom?: SeatSlot[]
}

const CLASS_META: Record<
  CoachClassCode,
  { name: string; total: string; note: string; legend: SeatSlot['type'][] }
> = {
  '1A': {
    name: 'First AC',
    total: '24 berths',
    note: '4-berth private Cabins (A–D) & 2-berth Coupes (E–F). Exact berth numbers are assigned after charting.',
    legend: ['LB', 'UB'],
  },
  '2A': {
    name: 'AC 2 Tier',
    total: '54 berths',
    note: 'Standard 6-berth bay: 4 main berths (LB/UB) + 2 side berths (SL/SU).',
    legend: ['LB', 'UB', 'SL', 'SU'],
  },
  '3A': {
    name: 'AC 3 Tier',
    total: '72 berths',
    note: 'Standard LHB 8-berth bay: 6 main berths (LB/MB/UB) + 2 side berths (SL/SU).',
    legend: ['LB', 'MB', 'UB', 'SL', 'SU'],
  },
  '3E': {
    name: 'AC 3 Economy',
    total: '80 berths',
    note: 'Compact 8-berth AC economy bays (some LHB rakes have 83 berths with an extra half bay).',
    legend: ['LB', 'MB', 'UB', 'SL', 'SU'],
  },
  EC: {
    name: 'Executive Chair Car',
    total: '56 seats',
    note: 'Wide 2 + 2 reclining AC seats across 14 rows.',
    legend: ['W', 'A'],
  },
  CC: {
    name: 'AC Chair Car',
    total: '75 seats',
    note: 'Standard 3 + 2 AC seating across 15 rows.',
    legend: ['W', 'M', 'A'],
  },
  SL: {
    name: 'Sleeper (Non-AC)',
    total: '72 berths',
    note: 'Standard 8-berth bay: 6 main berths (LB/MB/UB) + 2 side berths (SL/SU).',
    legend: ['LB', 'MB', 'UB', 'SL', 'SU'],
  },
  '2S': {
    name: 'Second Sitting',
    total: '108 seats',
    note: 'Reserved 3 + 3 bench seating across 18 rows.',
    legend: ['W', 'M', 'A'],
  },
  GN: {
    name: 'General (Unreserved)',
    total: 'Open seating',
    note: 'Unreserved benches — no fixed seat numbers.',
    legend: ['OPEN'],
  },
}

const TYPE_LABEL: Record<SeatSlot['type'], string> = {
  LB: 'Lower Berth',
  MB: 'Middle Berth',
  UB: 'Upper Berth',
  SL: 'Side Lower',
  SU: 'Side Upper',
  W: 'Window Seat',
  M: 'Middle Seat',
  A: 'Aisle Seat',
  OPEN: 'Open Bench',
}

function buildBays(cls: CoachClassCode): BayRow[] {
  const bays: BayRow[] = []

  if (cls === 'SL' || cls === '3A' || cls === '3E') {
    const count = cls === '3E' ? 10 : 9
    for (let b = 0; b < count; b++) {
      const s = b * 8
      const bayName = `Bay ${b + 1}`
      bays.push({
        id: `bay-${b + 1}`,
        title: bayName,
        leftTop: [
          { num: s + 1, type: 'LB', label: 'LB', bay: bayName },
          { num: s + 2, type: 'MB', label: 'MB', bay: bayName },
          { num: s + 3, type: 'UB', label: 'UB', bay: bayName },
        ],
        leftBottom: [
          { num: s + 4, type: 'LB', label: 'LB', bay: bayName },
          { num: s + 5, type: 'MB', label: 'MB', bay: bayName },
          { num: s + 6, type: 'UB', label: 'UB', bay: bayName },
        ],
        rightTop: [{ num: s + 7, type: 'SL', label: 'SL', bay: bayName }],
        rightBottom: [{ num: s + 8, type: 'SU', label: 'SU', bay: bayName }],
      })
    }
    return bays
  }

  if (cls === '2A') {
    for (let b = 0; b < 9; b++) {
      const s = b * 6
      const bayName = `Bay ${b + 1}`
      bays.push({
        id: `bay-${b + 1}`,
        title: bayName,
        leftTop: [
          { num: s + 1, type: 'LB', label: 'LB', bay: bayName },
          { num: s + 2, type: 'UB', label: 'UB', bay: bayName },
        ],
        leftBottom: [
          { num: s + 3, type: 'LB', label: 'LB', bay: bayName },
          { num: s + 4, type: 'UB', label: 'UB', bay: bayName },
        ],
        rightTop: [{ num: s + 5, type: 'SL', label: 'SL', bay: bayName }],
        rightBottom: [{ num: s + 6, type: 'SU', label: 'SU', bay: bayName }],
      })
    }
    return bays
  }

  if (cls === '1A') {
    const names = ['Cabin A', 'Cabin B', 'Cabin C', 'Cabin D', 'Coupe E', 'Coupe F']
    let n = 1
    names.forEach((title, idx) => {
      const isCoupe = idx >= 4
      if (isCoupe) {
        bays.push({
          id: `c-${idx}`,
          title,
          leftTop: [
            { num: n++, type: 'LB', label: 'LB', bay: title },
            { num: n++, type: 'UB', label: 'UB', bay: title },
          ],
          rightTop: [],
        })
      } else {
        bays.push({
          id: `c-${idx}`,
          title,
          leftTop: [
            { num: n++, type: 'LB', label: 'LB', bay: title },
            { num: n++, type: 'UB', label: 'UB', bay: title },
          ],
          leftBottom: [
            { num: n++, type: 'LB', label: 'LB', bay: title },
            { num: n++, type: 'UB', label: 'UB', bay: title },
          ],
          rightTop: [],
        })
      }
    })
    return bays
  }

  if (cls === 'EC') {
    for (let r = 0; r < 14; r++) {
      const s = r * 4
      const rowName = `Row ${r + 1}`
      bays.push({
        id: `row-${r + 1}`,
        title: rowName,
        leftTop: [
          { num: s + 1, type: 'W', label: 'W', bay: rowName },
          { num: s + 2, type: 'A', label: 'A', bay: rowName },
        ],
        rightTop: [
          { num: s + 3, type: 'A', label: 'A', bay: rowName },
          { num: s + 4, type: 'W', label: 'W', bay: rowName },
        ],
      })
    }
    return bays
  }

  if (cls === 'CC') {
    for (let r = 0; r < 15; r++) {
      const s = r * 5
      const rowName = `Row ${r + 1}`
      bays.push({
        id: `row-${r + 1}`,
        title: rowName,
        leftTop: [
          { num: s + 1, type: 'W', label: 'W', bay: rowName },
          { num: s + 2, type: 'M', label: 'M', bay: rowName },
          { num: s + 3, type: 'A', label: 'A', bay: rowName },
        ],
        rightTop: [
          { num: s + 4, type: 'A', label: 'A', bay: rowName },
          { num: s + 5, type: 'W', label: 'W', bay: rowName },
        ],
      })
    }
    return bays
  }

  if (cls === '2S') {
    for (let r = 0; r < 18; r++) {
      const s = r * 6
      const rowName = `Row ${r + 1}`
      bays.push({
        id: `row-${r + 1}`,
        title: rowName,
        leftTop: [
          { num: s + 1, type: 'W', label: 'W', bay: rowName },
          { num: s + 2, type: 'M', label: 'M', bay: rowName },
          { num: s + 3, type: 'A', label: 'A', bay: rowName },
        ],
        rightTop: [
          { num: s + 4, type: 'A', label: 'A', bay: rowName },
          { num: s + 5, type: 'M', label: 'M', bay: rowName },
          { num: s + 6, type: 'W', label: 'W', bay: rowName },
        ],
      })
    }
    return bays
  }

  // General (GN)
  for (let b = 0; b < 6; b++) {
    const title = `Section ${b + 1}`
    bays.push({
      id: `gn-${b}`,
      title,
      leftTop: [
        { num: 0, type: 'OPEN', label: 'Bench', bay: title },
        { num: 0, type: 'OPEN', label: 'Bench', bay: title },
      ],
      rightTop: [
        { num: 0, type: 'OPEN', label: 'Bench', bay: title },
        { num: 0, type: 'OPEN', label: 'Bench', bay: title },
      ],
    })
  }
  return bays
}

const ALL_CODES: CoachClassCode[] = ['1A', '2A', '3A', '3E', 'EC', 'CC', 'SL', '2S', 'GN']

export function SeatMap({
  embedded = false,
  activeCoach,
  coachPos,
  coachList,
  onSelectCoach,
  availableClasses,
  defaultClass,
}: {
  embedded?: boolean
  activeCoach?: string
  coachPos?: string
  coachList?: string[]
  onSelectCoach?: (idx: number) => void
  availableClasses?: CoachClassCode[]
  defaultClass?: CoachClassCode
}) {
  const coachCls = coachCodeToClass(activeCoach)
  const [selectedClass, setSelectedClass] = useState<CoachClassCode>(
    coachCls ?? defaultClass ?? availableClasses?.[0] ?? '3A',
  )
  const [seatInput, setSeatInput] = useState('')
  const [pickedSeat, setPickedSeat] = useState<SeatSlot | null>(null)

  useEffect(() => {
    if (coachCls) {
      setSelectedClass(coachCls)
      setPickedSeat(null)
      setSeatInput('')
    }
  }, [activeCoach, coachCls])

  const meta = CLASS_META[selectedClass]
  const bays = useMemo(() => buildBays(selectedClass), [selectedClass])
  const allSeats = useMemo(
    () =>
      bays.flatMap((b) => [
        ...b.leftTop,
        ...(b.leftBottom ?? []),
        ...b.rightTop,
        ...(b.rightBottom ?? []),
      ]),
    [bays],
  )

  const orderedCodes = useMemo(() => {
    if (!availableClasses?.length) return ALL_CODES
    return [...availableClasses, ...ALL_CODES.filter((c) => !availableClasses.includes(c))]
  }, [availableClasses])

  function findSeat(val: string) {
    setSeatInput(val)
    const n = Number(val.trim())
    if (!Number.isFinite(n) || n <= 0) {
      setPickedSeat(null)
      return
    }
    const found = allSeats.find((s) => s.num === n) ?? null
    setPickedSeat(found)
  }

  const seatFeatureLabel = (t: SeatSlot['type']) => {
    if (t === 'LB') return 'Lower · Easy access'
    if (t === 'SL') return 'Side Lower · Window'
    if (t === 'SU') return 'Side Upper · Window'
    if (t === 'W') return 'Window seat'
    if (t === 'MB') return 'Middle berth'
    if (t === 'UB') return 'Upper berth'
    if (t === 'A') return 'Aisle seat'
    if (t === 'M') return 'Middle seat'
    return 'Open bench'
  }

  const bayHasPicked = (bay: BayRow) =>
    !!pickedSeat?.num &&
    [...bay.leftTop, ...(bay.leftBottom ?? []), ...bay.rightTop, ...(bay.rightBottom ?? [])].some(
      (s) => s.num === pickedSeat.num,
    )

  const isSeater = selectedClass === 'EC' || selectedClass === 'CC' || selectedClass === '2S'

  return (
    <section
      className={'seatmap-card' + (embedded ? ' is-embedded' : '')}
      aria-label="Coach seat map"
    >
      <div className="seatmap-compact-head">
        <div>
          <strong>
            {activeCoach && coachCls === selectedClass
              ? `Coach ${activeCoach} · ${meta.name}`
              : `${selectedClass} · ${meta.name}`}
          </strong>
          <small>
            {meta.total} · Overhead 2D view · Tap any seat for details
          </small>
        </div>
        {coachPos && activeCoach && coachCls === selectedClass && (
          <span className="seatmap-coach-badge">Pos {coachPos}</span>
        )}
      </div>

      {selectedClass !== 'GN' && (
        <div className="seatmap-find">
          <Search size={15} />
          <input
            type="text"
            inputMode="numeric"
            placeholder={`Enter seat / berth no. (1–${allSeats.length})`}
            value={seatInput}
            onChange={(e) => findSeat(e.target.value)}
          />
          {seatInput && (
            <button
              type="button"
              className="seatmap-clear"
              onClick={() => {
                setSeatInput('')
                setPickedSeat(null)
              }}
            >
              Clear
            </button>
          )}
        </div>
      )}

      {pickedSeat && (
        <div className="seatmap-hero">
          <div className="seatmap-hero-top">
            <div>
              <div className="seatmap-hero-eyebrow">
                {activeCoach && coachCls === selectedClass
                  ? `Coach ${activeCoach} · ${selectedClass}`
                  : `Selected Seat · ${selectedClass}`}
              </div>
              <div className="seatmap-hero-num">Seat #{pickedSeat.num}</div>
              <div className="seatmap-hero-sub">
                {TYPE_LABEL[pickedSeat.type]} · {pickedSeat.bay}
              </div>
            </div>
            <button
              type="button"
              className="seatmap-hero-close"
              onClick={() => {
                setPickedSeat(null)
                setSeatInput('')
              }}
              aria-label="Close seat details"
            >
              Close
            </button>
          </div>
          <div className="seatmap-hero-tags">
            <span>{pickedSeat.label}</span>
            <span>{seatFeatureLabel(pickedSeat.type)}</span>
            <span>{pickedSeat.bay}</span>
          </div>
        </div>
      )}

      {!embedded && (
        <div className="seatmap-pills" role="tablist" aria-label="Select seat class layout">
          {(availableClasses?.length
            ? ALL_CODES.filter((c) => availableClasses.includes(c))
            : orderedCodes
          ).map((code) => {
            const isAvail = !!availableClasses?.includes(code)
            const isActive = selectedClass === code
            return (
              <button
                key={code}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={
                  'seatmap-pill' + (isActive ? ' is-active' : '') + (isAvail ? ' is-avail' : '')
                }
                onClick={() => {
                  setSelectedClass(code)
                  setPickedSeat(null)
                  setSeatInput('')
                  if (coachList?.length && onSelectCoach) {
                    const matchIdx = coachList.findIndex((c) => coachCodeToClass(c) === code)
                    if (matchIdx >= 0) onSelectCoach(matchIdx)
                  }
                }}
              >
                {code}
              </button>
            )
          })}
        </div>
      )}

      <div className="seatmap-legend">
        {meta.legend.map((t) => (
          <span key={t}>
            <i className={`t-${t}`} />
            {t === 'OPEN' ? 'Open Bench' : `${t} · ${TYPE_LABEL[t].split(' ')[0]}`}
          </span>
        ))}
      </div>

      <div className="sm2d-viewport">
        <div className="sm2d-vestibule" aria-hidden="true" />
        <div className="sm2d-shell">
          <div className="sm2d-end-zone">
            <span className="sm2d-chip">WC</span>
            <span>▲ Engine End</span>
            <span className="sm2d-chip">
              <DoorOpen size={11} /> Door
            </span>
          </div>

          <div className="sm2d-bay-stack">
            {bays.map((bay) => {
              const isYours = bayHasPicked(bay)
              return (
                <div className={'sm2d-bay' + (isYours ? ' is-your-bay' : '')} key={bay.id}>
                  <div className="seatmap-bay-title">
                    <span>{bay.title}</span>
                    {isYours && <span className="your-bay-pill">Your bay</span>}
                  </div>
                  <div className="seatmap-grid">
                    <div className="seatmap-side">
                      <div className="seatmap-row">
                        {bay.leftTop.map((seat, i) => (
                          <button
                            key={i}
                            type="button"
                            disabled={seat.num === 0}
                            className={
                              `sm2d-berth top-face t-${seat.type}` +
                              (pickedSeat?.num && pickedSeat.num === seat.num ? ' is-picked' : '')
                            }
                            onClick={() => {
                              if (seat.num > 0) {
                                setPickedSeat(seat)
                                setSeatInput(String(seat.num))
                              }
                            }}
                            title={
                              seat.num
                                ? `Seat ${seat.num} · ${TYPE_LABEL[seat.type]}`
                                : 'Unreserved bench'
                            }
                          >
                            <b>{seat.num || 'GN'}</b>
                            <small>{seat.label}</small>
                          </button>
                        ))}
                      </div>
                      {bay.leftBottom && (
                        <div className="seatmap-row">
                          {bay.leftBottom.map((seat, i) => (
                            <button
                              key={i}
                              type="button"
                              className={
                                `sm2d-berth bot-face t-${seat.type}` +
                                (pickedSeat?.num && pickedSeat.num === seat.num ? ' is-picked' : '')
                              }
                              onClick={() => {
                                setPickedSeat(seat)
                                setSeatInput(String(seat.num))
                              }}
                              title={`Seat ${seat.num} · ${TYPE_LABEL[seat.type]}`}
                            >
                              <b>{seat.num}</b>
                              <small>{seat.label}</small>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {bay.rightTop.length > 0 && (
                      <>
                        <div className="sm2d-aisle" aria-hidden="true">
                          AISLE
                        </div>
                        <div className={'seatmap-side seatmap-right' + (isSeater ? ' is-seater' : '')}>
                          <div className="seatmap-row">
                            {bay.rightTop.map((seat, i) => (
                              <button
                                key={i}
                                type="button"
                                disabled={seat.num === 0}
                                className={
                                  `sm2d-berth top-face t-${seat.type}` +
                                  (pickedSeat?.num && pickedSeat.num === seat.num ? ' is-picked' : '')
                                }
                                onClick={() => {
                                  if (seat.num > 0) {
                                    setPickedSeat(seat)
                                    setSeatInput(String(seat.num))
                                  }
                                }}
                                title={
                                  seat.num
                                    ? `Seat ${seat.num} · ${TYPE_LABEL[seat.type]}`
                                    : 'Unreserved bench'
                                }
                              >
                                <b>{seat.num || 'GN'}</b>
                                <small>{seat.label}</small>
                              </button>
                            ))}
                          </div>
                          {bay.rightBottom && (
                            <div className="seatmap-row">
                              {bay.rightBottom.map((seat, i) => (
                                <button
                                  key={i}
                                  type="button"
                                  className={
                                    `sm2d-berth bot-face t-${seat.type}` +
                                    (pickedSeat?.num && pickedSeat.num === seat.num
                                      ? ' is-picked'
                                      : '')
                                  }
                                  onClick={() => {
                                    setPickedSeat(seat)
                                    setSeatInput(String(seat.num))
                                  }}
                                  title={`Seat ${seat.num} · ${TYPE_LABEL[seat.type]}`}
                                >
                                  <b>{seat.num}</b>
                                  <small>{seat.label}</small>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="sm2d-end-zone is-bottom">
            <span className="sm2d-chip">
              <DoorOpen size={11} /> Door
            </span>
            <span>Guard End ▼</span>
            <span className="sm2d-chip">WC</span>
          </div>
        </div>
        <div className="sm2d-vestibule is-bottom" aria-hidden="true" />
      </div>

      <p className="seatmap-note">{meta.note}</p>
    </section>
  )
}
