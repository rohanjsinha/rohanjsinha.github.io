import { coachName } from '../core/fleet'
import { coachCodeToClass } from './SeatMap'

export type TrainLivery = {
  id: string
  label: string
  locoBodyTop: string
  locoBodyBot: string
  locoBand: string
  locoName: string
  coachBody: string
  coachRoof: string
  coachWin: string
}

export function resolveTrainLivery(
  cat?: string,
  motionClass?: string,
  trainName?: string,
): TrainLivery {
  const c = (cat || '').toUpperCase()
  const m = (motionClass || '').toUpperCase()
  const n = (trainName || '').toUpperCase()

  if (n.includes('HUMSAFAR') || n.includes('HAMSAFAR')) {
    return {
      id: 'humsafar',
      label: 'Humsafar',
      locoBodyTop: '#f0f9ff',
      locoBodyBot: '#bae6fd',
      locoBand: '#0284c7',
      locoName: 'WAP-7',
      coachBody: '#e0f2fe',
      coachRoof: '#0369a1',
      coachWin: '#38bdf8',
    }
  }
  if (c === 'VNDB' || c === 'VNDS' || c === 'VNDM' || n.includes('VANDE BHARAT')) {
    return {
      id: 'vande',
      label: 'Vande Bharat',
      locoBodyTop: '#ffffff',
      locoBodyBot: '#e2e8f0',
      locoBand: '#1d4ed8',
      locoName: 'VB',
      coachBody: '#f8fafc',
      coachRoof: '#1d4ed8',
      coachWin: '#0ea5e9',
    }
  }
  if (c === 'TEJ' || n.includes('TEJAS')) {
    return {
      id: 'tejas',
      label: 'Tejas',
      locoBodyTop: '#fffbeb',
      locoBodyBot: '#fde68a',
      locoBand: '#d97706',
      locoName: 'TEJAS',
      coachBody: '#fffbeb',
      coachRoof: '#b45309',
      coachWin: '#0ea5e9',
    }
  }
  if (c === 'AMTB' || n.includes('AMRIT BHARAT')) {
    return {
      id: 'amrit',
      label: 'Amrit Bharat',
      locoBodyTop: '#fff7ed',
      locoBodyBot: '#fed7aa',
      locoBand: '#ea580c',
      locoName: 'AB',
      coachBody: '#ffedd5',
      coachRoof: '#c2410c',
      coachWin: '#38bdf8',
    }
  }
  if (c === 'RAJ') {
    return {
      id: 'rajdhani',
      label: 'Rajdhani LHB',
      locoBodyTop: '#f8fafc',
      locoBodyBot: '#e2e8f0',
      locoBand: '#dc2626',
      locoName: 'WAP-7',
      coachBody: '#f1f5f9',
      coachRoof: '#b91c1c',
      coachWin: '#38bdf8',
    }
  }
  if (c === 'SHT' || c === 'JSH') {
    return {
      id: 'shatabdi',
      label: 'Shatabdi LHB',
      locoBodyTop: '#f8fafc',
      locoBodyBot: '#dbeafe',
      locoBand: '#0284c7',
      locoName: 'WAP-7',
      coachBody: '#eff6ff',
      coachRoof: '#0369a1',
      coachWin: '#38bdf8',
    }
  }
  if (c === 'DRNT' || n.includes('DURONTO')) {
    return {
      id: 'duronto',
      label: 'Duronto LHB',
      locoBodyTop: '#f0fdf4',
      locoBodyBot: '#fef08a',
      locoBand: '#16a34a',
      locoName: 'WAP-7',
      coachBody: '#f0fdf4',
      coachRoof: '#15803d',
      coachWin: '#38bdf8',
    }
  }
  if (c === 'GBR' || n.includes('GARIB RATH')) {
    return {
      id: 'garibrath',
      label: 'Garib Rath',
      locoBodyTop: '#ecfdf5',
      locoBodyBot: '#bbf7d0',
      locoBand: '#059669',
      locoName: 'WAP-7',
      coachBody: '#dcfce7',
      coachRoof: '#047857',
      coachWin: '#38bdf8',
    }
  }
  if (m === 'EMU' || c === 'SUB' || c === 'EMU') {
    return {
      id: 'local',
      label: 'Local EMU',
      locoBodyTop: '#faf5ff',
      locoBodyBot: '#e9d5ff',
      locoBand: '#7e22ce',
      locoName: 'EMU',
      coachBody: '#f5f3ff',
      coachRoof: '#6b21a8',
      coachWin: '#38bdf8',
    }
  }
  if (m === 'MEMU' || m === 'DMU' || c === 'MEMU' || c === 'DMU' || c === 'PAS') {
    return {
      id: 'memu',
      label: 'MEMU / Pass',
      locoBodyTop: '#fefce8',
      locoBodyBot: '#dbeafe',
      locoBand: '#1d4ed8',
      locoName: 'MEMU',
      coachBody: '#eff6ff',
      coachRoof: '#1e40af',
      coachWin: '#38bdf8',
    }
  }
  return {
    id: 'lhb',
    label: c === 'SUF' ? 'Superfast LHB' : 'Express LHB',
    locoBodyTop: '#f8fafc',
    locoBodyBot: '#e2e8f0',
    locoBand: '#dc2626',
    locoName: 'WAP-7',
    coachBody: '#f1f5f9',
    coachRoof: '#b91c1c',
    coachWin: '#38bdf8',
  }
}

function classRoofColor(code: string, fallbackRoof: string): string {
  const c = code.trim().toUpperCase()
  if (/^PC$/i.test(c)) return '#c2410c'
  const cls = coachCodeToClass(code)
  if (cls === '1A') return '#4338ca'
  if (cls === '2A') return '#1d4ed8'
  if (cls === '3A') return '#0284c7'
  if (cls === '3E') return '#0891b2'
  if (cls === 'EC' || cls === 'CC') return '#0d9488'
  if (cls === 'SL') return '#16a34a'
  if (cls === '2S') return '#d97706'
  if (cls === 'GN') return '#475569'
  return fallbackRoof
}

function LocoSvg({ livery, flipped }: { livery: TrainLivery; flipped: boolean }) {
  const gid = `loco-${livery.id}`
  return (
    <div className="cp2d-unit">
      <div className="cp2d-car is-engine" title={`${livery.label} Locomotive`}>
        <svg viewBox="0 0 96 54" width="96" height="54">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={livery.locoBodyTop} />
              <stop offset="100%" stopColor={livery.locoBodyBot} />
            </linearGradient>
            <linearGradient id={`${gid}-glass`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="55%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
          </defs>
          <g transform={flipped ? 'translate(96,0) scale(-1,1)' : undefined}>
            <rect x="54" y="12" width="16" height="2.4" rx="1" fill="#334155" />
            <path
              d="M58 12 L50 6.5 L62 2.2 L74 6.5 L66 12"
              fill="none"
              stroke="#334155"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <line
              x1="54"
              y1="2.2"
              x2="70"
              y2="2.2"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect x="28" y="11" width="18" height="3.5" rx="1.4" fill="#64748b" />
            <path d="M8 29 L0 23 L0 35 Z" fill="#fef08a" opacity="0.6" />
            <path
              className="cp2d-stroke"
              d="M8 40 L9 31 L16 15.5 Q18.5 13.5 23 13.5 L88 13.5 Q92 13.5 92 17.5 L92 40 Z"
              fill={`url(#${gid})`}
              stroke="#334155"
              strokeWidth="1.5"
            />
            <path d="M8.6 30.5 L91.4 30.5 L91.4 37 L8.6 37 Z" fill={livery.locoBand} />
            <path d="M22 15.2 L88 15.2" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.88" />
            <path
              d="M18 16.5 L28 16.5 L28 26 L13.5 26 Z"
              fill={`url(#${gid}-glass)`}
              stroke="#1e293b"
              strokeWidth="1"
            />
            <path d="M19.5 18 L24 18 L21.5 24.5 L16.2 24.5 Z" fill="#ffffff" opacity="0.38" />
            <rect
              x="31"
              y="17.5"
              width="7.5"
              height="8"
              rx="1.2"
              fill={`url(#${gid}-glass)`}
              stroke="#1e293b"
              strokeWidth="0.8"
            />
            <g fill="#94a3b8" stroke="#475569" strokeWidth="0.6">
              <rect x="43" y="18.5" width="12" height="8.5" rx="1" />
              <rect x="61" y="18.5" width="12" height="8.5" rx="1" />
            </g>
            <g stroke="#334155" strokeWidth="0.7">
              <line x1="45" y1="21" x2="53" y2="21" />
              <line x1="45" y1="23.5" x2="53" y2="23.5" />
              <line x1="45" y1="25.8" x2="53" y2="25.8" />
              <line x1="63" y1="21" x2="71" y2="21" />
              <line x1="63" y1="23.5" x2="71" y2="23.5" />
              <line x1="63" y1="25.8" x2="71" y2="25.8" />
            </g>
            <rect
              x="78"
              y="17.5"
              width="7.5"
              height="8"
              rx="1.2"
              fill={`url(#${gid}-glass)`}
              stroke="#1e293b"
              strokeWidth="0.8"
            />
            <circle cx="11.2" cy="28.8" r="2.3" fill="#fef08a" stroke="#a16207" strokeWidth="0.7" />
            <text
              x="53"
              y="35.8"
              textAnchor="middle"
              fontSize="6.8"
              fontWeight="900"
              fill="#ffffff"
              letterSpacing="0.8"
            >
              {livery.locoName}
            </text>
            <path d="M9 38.5 L4.5 45 L13.5 45 L13.5 40 Z" fill={livery.locoBand} stroke="#1e293b" strokeWidth="0.7" />
            <rect x="12" y="40" width="79" height="4" rx="1" fill="#1e293b" />
            <rect x="15" y="43.5" width="28" height="4" rx="1.3" fill="#334155" />
            <circle cx="20" cy="49" r="3.9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
            <circle cx="29" cy="49" r="3.9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
            <circle cx="38" cy="49" r="3.9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
            <rect x="57" y="43.5" width="28" height="4" rx="1.3" fill="#334155" />
            <circle cx="62" cy="49" r="3.9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
            <circle cx="71" cy="49" r="3.9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
            <circle cx="80" cy="49" r="3.9" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.3" />
          </g>
        </svg>
      </div>
      <div className="cp2d-track" />
      <span className="cp2d-pos">ENG</span>
    </div>
  )
}

export function CoachStrip2D({
  trainNum,
  trainName,
  cat,
  motionClass,
  sourceLabel,
  layout,
  selectedIdx,
  flip,
  onToggleFlip,
  onSelectCoach,
}: {
  trainNum: string
  trainName: string
  cat?: string
  motionClass?: string
  sourceLabel: string
  layout: string[]
  selectedIdx: number
  flip: boolean
  onToggleFlip: () => void
  onSelectCoach: (idx: number) => void
}) {
  const livery = resolveTrainLivery(cat, motionClass, trainName)
  const shortName = trainName.split(/\s+/).slice(0, 2).join(' ')
  const hasEngineInList = layout.some((c) => /^(ENG|LOCO)$/i.test(c.trim()))

  return (
    <div className="cp2d-wrap">
      <div className="cp2d-head">
        <div>
          <strong>
            Coach Position · {trainNum} {shortName}
          </strong>
          <small>
            <i className="cp2d-dot" />
            {sourceLabel} · {livery.label}
          </small>
        </div>
        <button type="button" className="cp2d-rev" onClick={onToggleFlip}>
          ⇄ Reverse
        </button>
      </div>

      <div className="cp2d-stage">
        <div className="cp2d-dir">
          <span>{flip ? '◀ Guard / Rear' : '◀ Engine Front'}</span>
          <span>{flip ? 'Engine Front ▶' : 'Guard / Rear ▶'}</span>
        </div>

        <div className="cp2d-scroll">
          <div className="cp2d-line" role="list" aria-label="2D train coach position order">
            {!flip && !hasEngineInList && (
              <>
                <LocoSvg livery={livery} flipped={false} />
                <div className="cp2d-bellow-col">
                  <div className="cp2d-bellow" />
                  <div className="cp2d-track" />
                  <span className="cp2d-pos">&nbsp;</span>
                </div>
              </>
            )}

            {layout.map((code, i) => {
              const isEngineCode = /^(ENG|LOCO)$/i.test(code.trim())
              if (isEngineCode) {
                return (
                  <div key={`${code}-${i}`} style={{ display: 'inline-flex', alignItems: 'flex-end' }}>
                    <LocoSvg livery={livery} flipped={flip} />
                    {i < layout.length - 1 && (
                      <div className="cp2d-bellow-col">
                        <div className="cp2d-bellow" />
                        <div className="cp2d-track" />
                        <span className="cp2d-pos">&nbsp;</span>
                      </div>
                    )}
                  </div>
                )
              }

              const active = selectedIdx === i
              const posNum = flip ? layout.length - i : i + 1
              const roof = classRoofColor(code, livery.coachRoof)
              const gradId = `cg-${livery.id}-${i}`

              return (
                <div key={`${code}-${i}`} style={{ display: 'inline-flex', alignItems: 'flex-end' }}>
                  <div className="cp2d-unit">
                    <button
                      type="button"
                      role="listitem"
                      aria-pressed={active}
                      className={'cp2d-car' + (active ? ' is-active' : '')}
                      title={`${code} · ${coachName(code)} (Position ${posNum})`}
                      onClick={() => onSelectCoach(i)}
                    >
                      <svg viewBox="0 0 78 54" width="78" height="54">
                        <defs>
                          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="65%" stopColor={livery.coachBody} />
                            <stop offset="100%" stopColor="#cbd5e1" />
                          </linearGradient>
                        </defs>
                        <rect x="16" y="11.5" width="17" height="3" rx="1.5" fill="#64748b" />
                        <rect x="45" y="11.5" width="17" height="3" rx="1.5" fill="#64748b" />
                        <rect
                          className="cp2d-stroke"
                          x="1.5"
                          y="13.8"
                          width="75"
                          height="26.5"
                          rx="5.5"
                          fill={`url(#${gradId})`}
                          stroke="#475569"
                          strokeWidth="1.35"
                        />
                        <path
                          d="M2.6 17.6 Q2.6 14.5 6.4 14.5 L71.6 14.5 Q75.4 14.5 75.4 17.6 Z"
                          fill={roof}
                        />
                        <rect x="9.5" y="18.2" width="59" height="7.4" rx="2.2" fill="#0f172a" />
                        <rect x="10.5" y="19" width="57" height="5.8" rx="1.7" fill={livery.coachWin} opacity="0.82" />
                        <g stroke="#0f172a" strokeWidth="0.9" opacity="0.45">
                          <line x1="22" y1="18.5" x2="22" y2="25.2" />
                          <line x1="39" y1="18.5" x2="39" y2="25.2" />
                          <line x1="56" y1="18.5" x2="56" y2="25.2" />
                        </g>
                        <path d="M13 19.2 L19 19.2 L16 24.4 L10.8 24.4 Z" fill="#ffffff" opacity="0.32" />
                        <path d="M41 19.2 L47 19.2 L44 24.4 L38.8 24.4 Z" fill="#ffffff" opacity="0.28" />
                        <rect x="3.2" y="18.8" width="4.8" height="17" rx="1.1" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.7" />
                        <rect x="4.3" y="20.6" width="2.6" height="4.2" rx="0.6" fill="#334155" opacity="0.65" />
                        <rect x="70" y="18.8" width="4.8" height="17" rx="1.1" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.7" />
                        <rect x="71.1" y="20.6" width="2.6" height="4.2" rx="0.6" fill="#334155" opacity="0.65" />
                        <rect x="2.2" y="34.8" width="73.6" height="4.4" rx="1.2" fill={roof} />
                        <rect
                          x="22.5"
                          y="24.5"
                          width="33"
                          height="14.2"
                          rx="4"
                          fill={active ? '#2563eb' : '#ffffff'}
                          stroke={active ? '#1d4ed8' : roof}
                          strokeWidth="1.35"
                        />
                        <text
                          x="39"
                          y="35.3"
                          textAnchor="middle"
                          fontSize="11.6"
                          fontWeight="900"
                          fill={active ? '#ffffff' : '#0f172a'}
                          letterSpacing="0.3"
                        >
                          {code}
                        </text>
                        <rect x="4.5" y="40.2" width="69" height="3" rx="1" fill="#1e293b" />
                        <rect x="31" y="43" width="16" height="3.2" rx="0.9" fill="#475569" />
                        <rect x="8.5" y="43.2" width="18.5" height="3.8" rx="1.3" fill="#334155" />
                        <circle cx="12.8" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                        <circle cx="12.8" cy="49" r="1.2" fill="#94a3b8" />
                        <circle cx="22.8" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                        <circle cx="22.8" cy="49" r="1.2" fill="#94a3b8" />
                        <rect x="51" y="43.2" width="18.5" height="3.8" rx="1.3" fill="#334155" />
                        <circle cx="55.2" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                        <circle cx="55.2" cy="49" r="1.2" fill="#94a3b8" />
                        <circle cx="65.2" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                        <circle cx="65.2" cy="49" r="1.2" fill="#94a3b8" />
                      </svg>
                    </button>
                    <div className="cp2d-track" />
                    <span className={'cp2d-pos' + (active ? ' is-active' : '')}>#{posNum}</span>
                  </div>
                  {i < layout.length - 1 && (
                    <div className="cp2d-bellow-col">
                      <div className="cp2d-bellow" />
                      <div className="cp2d-track" />
                      <span className="cp2d-pos">&nbsp;</span>
                    </div>
                  )}
                </div>
              )
            })}

            {flip && !hasEngineInList && (
              <>
                <div className="cp2d-bellow-col">
                  <div className="cp2d-bellow" />
                  <div className="cp2d-track" />
                  <span className="cp2d-pos">&nbsp;</span>
                </div>
                <LocoSvg livery={livery} flipped={true} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
