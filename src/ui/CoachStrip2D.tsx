import { coachName } from '../core/fleet'
import { coachCodeToClass } from './SeatMap'

export type EngineStyle = 'bullet' | 'wap7' | 'wap4' | 'amrit' | 'emu' | 'steam'

export type TrainLivery = {
  id: string
  label: string
  pngKey?:
    | 'vande'
    | 'rajdhani'
    | 'shatabdi'
    | 'amrit'
    | 'tejas'
    | 'duronto'
    | 'garibrath'
    | 'humsafar'
    | 'superfast'
    | 'express'
    | 'memu'
    | 'local'
    | 'steam'
    | 'parcel'
  engineStyle: EngineStyle
  locoTop: string
  locoBot: string
  locoBand: string
  locoAccent: string
  locoLabel: string
  coachBody: string
  coachRoof: string
  coachStripe: string
  coachSkirt: string
  coachWin: string
}

// 14 real transparent 2D PNG sets live in /public/sprites2d/ (engine + coach),
// matched 1-to-1 to the 3D sprites in /public/sprites/.
export function resolveTrainLivery(
  cat?: string,
  motionClass?: string,
  trainName?: string,
): TrainLivery {
  const c = (cat || '').toUpperCase()
  const m = (motionClass || '').toUpperCase()
  const n = (trainName || '').toUpperCase()

  if (c === 'PEXP' || n.includes('PARCEL')) {
    return {
      id: 'parcel',
      label: 'Parcel Cargo (WAG-12)',
      pngKey: 'parcel',
      engineStyle: 'wap7',
      locoTop: '#2563eb',
      locoBot: '#1d4ed8',
      locoBand: '#f8fafc',
      locoAccent: '#facc15',
      locoLabel: 'WAG-12',
      coachBody: '#1d4ed8',
      coachRoof: '#cbd5e1',
      coachStripe: '#f59e0b',
      coachSkirt: '#1e3a8a',
      coachWin: '#0f172a',
    }
  }
  if (n.includes('HUMSAFAR') || n.includes('HAMSAFAR')) {
    return {
      id: 'humsafar',
      label: 'Humsafar Express',
      pngKey: 'humsafar',
      engineStyle: 'wap7',
      locoTop: '#60a5fa',
      locoBot: '#1d4ed8',
      locoBand: '#f8fafc',
      locoAccent: '#f59e0b',
      locoLabel: 'WAP-7',
      coachBody: '#38bdf8',
      coachRoof: '#cbd5e1',
      coachStripe: '#0369a1',
      coachSkirt: '#0c4a6e',
      coachWin: '#0f172a',
    }
  }
  if (c === 'VNDB' || c === 'VNDS' || c === 'VNDM' || n.includes('VANDE BHARAT')) {
    return {
      id: 'vande',
      label: 'Vande Bharat',
      pngKey: 'vande',
      engineStyle: 'bullet',
      locoTop: '#ffffff',
      locoBot: '#e2e8f0',
      locoBand: '#1d4ed8',
      locoAccent: '#0f172a',
      locoLabel: 'VB',
      coachBody: '#f8fafc',
      coachRoof: '#cbd5e1',
      coachStripe: '#1d4ed8',
      coachSkirt: '#334155',
      coachWin: '#0f172a',
    }
  }
  if (c === 'TEJ' || n.includes('TEJAS')) {
    return {
      id: 'tejas',
      label: 'Tejas',
      pngKey: 'tejas',
      engineStyle: 'wap7',
      locoTop: '#fbbf24',
      locoBot: '#f59e0b',
      locoBand: '#c2410c',
      locoAccent: '#dc2626',
      locoLabel: 'TEJAS',
      coachBody: '#f59e0b',
      coachRoof: '#94a3b8',
      coachStripe: '#b45309',
      coachSkirt: '#334155',
      coachWin: '#0f172a',
    }
  }
  if (c === 'AMTB' || n.includes('AMRIT BHARAT')) {
    return {
      id: 'amrit',
      label: 'Amrit Bharat',
      pngKey: 'amrit',
      engineStyle: 'amrit',
      locoTop: '#475569',
      locoBot: '#334155',
      locoBand: '#f97316',
      locoAccent: '#ea580c',
      locoLabel: 'AB',
      coachBody: '#475569',
      coachRoof: '#94a3b8',
      coachStripe: '#f97316',
      coachSkirt: '#1e293b',
      coachWin: '#0f172a',
    }
  }
  if (c === 'RAJ' || n.includes('RAJDHANI')) {
    return {
      id: 'rajdhani',
      label: 'Rajdhani LHB',
      pngKey: 'rajdhani',
      engineStyle: 'wap7',
      locoTop: '#f8fafc',
      locoBot: '#e2e8f0',
      locoBand: '#dc2626',
      locoAccent: '#991b1b',
      locoLabel: 'WAP-7',
      coachBody: '#b91c1c',
      coachRoof: '#94a3b8',
      coachStripe: '#e2e8f0',
      coachSkirt: '#475569',
      coachWin: '#0f172a',
    }
  }
  if (c === 'SHT' || c === 'JSH' || n.includes('SHATABDI')) {
    return {
      id: 'shatabdi',
      label: 'Shatabdi LHB',
      pngKey: 'shatabdi',
      engineStyle: 'wap7',
      locoTop: '#e2e8f0',
      locoBot: '#cbd5e1',
      locoBand: '#1d4ed8',
      locoAccent: '#0284c7',
      locoLabel: 'WAP-7',
      coachBody: '#3b82f6',
      coachRoof: '#94a3b8',
      coachStripe: '#cbd5e1',
      coachSkirt: '#1e3a8a',
      coachWin: '#0f172a',
    }
  }
  if (c === 'DRNT' || n.includes('DURONTO')) {
    return {
      id: 'duronto',
      label: 'Duronto LHB',
      pngKey: 'duronto',
      engineStyle: 'wap7',
      locoTop: '#f8fafc',
      locoBot: '#e2e8f0',
      locoBand: '#16a34a',
      locoAccent: '#eab308',
      locoLabel: 'WAP-7',
      coachBody: '#f1f5f9',
      coachRoof: '#94a3b8',
      coachStripe: '#eab308',
      coachSkirt: '#15803d',
      coachWin: '#0f172a',
    }
  }
  if (c === 'GBR' || n.includes('GARIB RATH')) {
    return {
      id: 'garibrath',
      label: 'Garib Rath',
      pngKey: 'garibrath',
      engineStyle: 'wap7',
      locoTop: '#166534',
      locoBot: '#15803d',
      locoBand: '#eab308',
      locoAccent: '#facc15',
      locoLabel: 'WAP-7',
      coachBody: '#15803d',
      coachRoof: '#94a3b8',
      coachStripe: '#eab308',
      coachSkirt: '#14532d',
      coachWin: '#0f172a',
    }
  }
  if (n.includes('HERITAGE') || n.includes('STEAM')) {
    return {
      id: 'steam',
      label: 'Special Heritage',
      pngKey: 'steam',
      engineStyle: 'steam',
      locoTop: '#1e293b',
      locoBot: '#0f172a',
      locoBand: '#991b1b',
      locoAccent: '#d97706',
      locoLabel: 'STEAM',
      coachBody: '#7f1d1d',
      coachRoof: '#475569',
      coachStripe: '#fef3c7',
      coachSkirt: '#450a0a',
      coachWin: '#fef9c3',
    }
  }
  if (m === 'MEMU' || m === 'DMU' || c === 'MEMU' || c === 'DMU' || n.includes('MEMU') || n.includes('DEMU')) {
    return {
      id: 'memu',
      label: 'Passenger / MEMU',
      pngKey: 'memu',
      engineStyle: 'emu',
      locoTop: '#f1f5f9',
      locoBot: '#e2e8f0',
      locoBand: '#0f766e',
      locoAccent: '#facc15',
      locoLabel: 'MEMU',
      coachBody: '#f1f5f9',
      coachRoof: '#cbd5e1',
      coachStripe: '#0f766e',
      coachSkirt: '#134e4a',
      coachWin: '#0f172a',
    }
  }
  if (m === 'EMU' || c === 'SUB' || c === 'EMU' || n.includes('EMU') || n.includes('LOCAL')) {
    return {
      id: 'local',
      label: 'Local / Suburban',
      pngKey: 'local',
      engineStyle: 'emu',
      locoTop: '#f8fafc',
      locoBot: '#e2e8f0',
      locoBand: '#7e22ce',
      locoAccent: '#facc15',
      locoLabel: 'EMU',
      coachBody: '#f1f5f9',
      coachRoof: '#cbd5e1',
      coachStripe: '#7e22ce',
      coachSkirt: '#475569',
      coachWin: '#0f172a',
    }
  }
  if (c === 'TOD' || c === 'TRST' || n.includes('SUPERFAST SPECIAL') || n.includes('SF SPL')) {
    return {
      id: 'superfast',
      label: 'Superfast Special',
      pngKey: 'superfast',
      engineStyle: 'wap4',
      locoTop: '#991b1b',
      locoBot: '#7f1d1d',
      locoBand: '#f8fafc',
      locoAccent: '#dc2626',
      locoLabel: 'WAP-4',
      coachBody: '#1e3a8a',
      coachRoof: '#94a3b8',
      coachStripe: '#60a5fa',
      coachSkirt: '#1e293b',
      coachWin: '#0f172a',
    }
  }
  if (c === 'PAS') {
    return {
      id: 'memu',
      label: 'Passenger / MEMU',
      pngKey: 'memu',
      engineStyle: 'emu',
      locoTop: '#f1f5f9',
      locoBot: '#e2e8f0',
      locoBand: '#0f766e',
      locoAccent: '#facc15',
      locoLabel: 'MEMU',
      coachBody: '#f1f5f9',
      coachRoof: '#cbd5e1',
      coachStripe: '#0f766e',
      coachSkirt: '#134e4a',
      coachWin: '#0f172a',
    }
  }
  if (c === 'SUF') {
    return {
      id: 'superfast',
      label: 'Superfast WAP-4',
      pngKey: 'superfast',
      engineStyle: 'wap4',
      locoTop: '#991b1b',
      locoBot: '#7f1d1d',
      locoBand: '#f8fafc',
      locoAccent: '#dc2626',
      locoLabel: 'WAP-4',
      coachBody: '#1e3a8a',
      coachRoof: '#94a3b8',
      coachStripe: '#60a5fa',
      coachSkirt: '#1e293b',
      coachWin: '#0f172a',
    }
  }
  return {
    id: 'express',
    label: 'Mail / Express',
    pngKey: 'express',
    engineStyle: 'wap7',
    locoTop: '#f8fafc',
    locoBot: '#e2e8f0',
    locoBand: '#ea580c',
    locoAccent: '#c2410c',
    locoLabel: 'WAP-7',
    coachBody: '#1e40af',
    coachRoof: '#94a3b8',
    coachStripe: '#fb923c',
    coachSkirt: '#1e293b',
    coachWin: '#0f172a',
  }
}

function coachTypeBadge(code: string): { short: string; color: string } {
  const c = code.trim().toUpperCase()
  if (/^PC$/i.test(c)) return { short: 'PANTRY', color: '#ea580c' }
  if (/^EOG$/i.test(c)) return { short: 'POWER', color: '#475569' }
  if (/^SLR$|^DL\d$/i.test(c)) return { short: 'GUARD', color: '#475569' }
  if (/^GN$|^GEN$|^GS$|^UR$/i.test(c)) return { short: 'GEN', color: '#64748b' }
  const cls = coachCodeToClass(code)
  if (cls === '1A') return { short: '1st AC', color: '#4f46e5' }
  if (cls === '2A') return { short: 'AC 2T', color: '#1d4ed8' }
  if (cls === '3A') return { short: 'AC 3T', color: '#0284c7' }
  if (cls === '3E') return { short: 'AC 3E', color: '#0891b2' }
  if (cls === 'EC') return { short: 'EC AC', color: '#0d9488' }
  if (cls === 'CC') return { short: 'CC AC', color: '#0d9488' }
  if (cls === 'SL') return { short: 'SL', color: '#16a34a' }
  if (cls === '2S') return { short: '2S', color: '#d97706' }
  return { short: 'GEN', color: '#64748b' }
}

function LocoUnit({ livery, flipped }: { livery: TrainLivery; flipped: boolean }) {
  if (livery.pngKey) {
    return (
      <div className="cp2d-unit">
        <div className="cp2d-img-car is-engine" title={`${livery.label} Locomotive`}>
          <img
            src={`/sprites2d/${livery.pngKey}_engine.png`}
            alt={`${livery.label} engine`}
            style={{ transform: flipped ? 'scaleX(-1)' : undefined }}
            draggable={false}
          />
          <span className="cp2d-img-tag is-engine">{livery.locoLabel}</span>
        </div>
        <div className="cp2d-track" />
        <span className="cp2d-pos">ENG</span>
      </div>
    )
  }

  const gid = `loco-${livery.id}`
  const flipAttr = flipped ? 'translate(96,0) scale(-1,1)' : undefined

  if (livery.engineStyle === 'steam') {
    return (
      <div className="cp2d-unit">
        <div className="cp2d-car is-engine" title="Heritage Steam Locomotive">
          <svg viewBox="0 0 96 54" width="96" height="54">
            <g transform={flipAttr}>
              <rect x="18" y="10" width="7" height="12" rx="1" fill="#0f172a" />
              <rect x="16.5" y="9" width="10" height="2.4" rx="1" fill="#d97706" />
              <path d="M36 20 Q41 11 46 20 Z" fill="#d97706" stroke="#92400e" strokeWidth="0.8" />
              <rect x="14" y="20" width="46" height="17" rx="4" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <rect x="58" y="14" width="32" height="23" rx="3" fill="#7f1d1d" stroke="#450a0a" strokeWidth="1.3" />
              <rect x="56" y="12.5" width="36" height="3" rx="1" fill="#475569" />
              <rect x="65" y="18" width="11" height="10" rx="1.5" fill="#fef08a" stroke="#450a0a" strokeWidth="0.8" />
              <path d="M14 37 L5 45 L16 45 L16 37 Z" fill="#7f1d1d" stroke="#0f172a" strokeWidth="0.8" />
              <rect x="14" y="37" width="77" height="3.5" fill="#991b1b" />
              <circle cx="24" cy="46.5" r="5" fill="#7f1d1d" stroke="#cbd5e1" strokeWidth="1.3" />
              <circle cx="38" cy="46.5" r="5" fill="#7f1d1d" stroke="#cbd5e1" strokeWidth="1.3" />
              <circle cx="52" cy="46.5" r="5" fill="#7f1d1d" stroke="#cbd5e1" strokeWidth="1.3" />
              <circle cx="70" cy="47.5" r="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
              <circle cx="82" cy="47.5" r="4" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
            </g>
          </svg>
        </div>
        <div className="cp2d-track" />
        <span className="cp2d-pos">STEAM</span>
      </div>
    )
  }

  return (
    <div className="cp2d-unit">
      <div className="cp2d-car is-engine" title={`${livery.label} Locomotive`}>
        <svg viewBox="0 0 96 54" width="96" height="54">
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={livery.locoTop} />
              <stop offset="100%" stopColor={livery.locoBot} />
            </linearGradient>
          </defs>
          <g transform={flipAttr}>
            <rect x="54" y="12" width="16" height="2.4" rx="1" fill="#334155" />
            <path
              d="M58 12 L50 6.5 L62 2.2 L74 6.5 L66 12"
              fill="none"
              stroke={livery.engineStyle === 'emu' ? '#dc2626' : '#334155'}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <line x1="54" y1="2.2" x2="70" y2="2.2" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            <rect x="28" y="11" width="18" height="3.2" rx="1.2" fill="#64748b" />
            <path d="M8 29 L0 23 L0 35 Z" fill="#fef08a" opacity="0.55" />
            <path
              className="cp2d-stroke"
              d={
                livery.engineStyle === 'emu'
                  ? 'M8 40 L8 16.5 Q8 13.5 13 13.5 L88 13.5 Q92 13.5 92 17.5 L92 40 Z'
                  : 'M8 40 L9 31 L16 15.5 Q18.5 13.5 23 13.5 L88 13.5 Q92 13.5 92 17.5 L92 40 Z'
              }
              fill={`url(#${gid})`}
              stroke="#334155"
              strokeWidth="1.45"
            />
            <path d="M8.6 30.5 L91.4 30.5 L91.4 37.2 L8.6 37.2 Z" fill={livery.locoBand} />
            <rect x="8.6" y="28.2" width="82.8" height="2.4" fill={livery.locoAccent} opacity="0.92" />
            {livery.engineStyle === 'emu' && (
              <path d="M8 31 L18 31 L14 39 L8 39 Z" fill="#facc15" opacity="0.9" />
            )}
            <path
              d={
                livery.engineStyle === 'emu'
                  ? 'M12 16.5 L24 16.5 L24 25.5 L12 25.5 Z'
                  : 'M18 16.5 L28 16.5 L28 25.8 L13.5 25.8 Z'
              }
              fill="#0ea5e9"
              stroke="#1e293b"
              strokeWidth="0.9"
            />
            <rect x="31" y="17.5" width="7.5" height="8" rx="1.2" fill="#38bdf8" stroke="#1e293b" strokeWidth="0.8" />
            <rect x="43" y="18.5" width="12" height="8" rx="1" fill="#94a3b8" stroke="#475569" strokeWidth="0.6" />
            <rect x="61" y="18.5" width="12" height="8" rx="1" fill="#94a3b8" stroke="#475569" strokeWidth="0.6" />
            <rect x="78" y="17.5" width="7.5" height="8" rx="1.2" fill="#38bdf8" stroke="#1e293b" strokeWidth="0.8" />
            <circle cx="11.2" cy="28.8" r="2.2" fill="#fef08a" stroke="#a16207" strokeWidth="0.7" />
            <text
              x="53"
              y="36"
              textAnchor="middle"
              fontSize="6.8"
              fontWeight="900"
              fill={livery.locoBand === '#f8fafc' ? '#0f172a' : '#ffffff'}
              letterSpacing="0.7"
            >
              {livery.locoLabel}
            </text>
            <path d="M9 38.5 L4.5 45 L13.5 45 L13.5 40 Z" fill={livery.locoBand} stroke="#1e293b" strokeWidth="0.7" />
            <rect x="12" y="40" width="79" height="4" rx="1" fill="#1e293b" />
            <rect x="15" y="43.5" width="28" height="4" rx="1.3" fill="#334155" />
            <circle cx="20" cy="49" r="3.8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
            <circle cx="29" cy="49" r="3.8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
            <circle cx="38" cy="49" r="3.8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
            <rect x="57" y="43.5" width="28" height="4" rx="1.3" fill="#334155" />
            <circle cx="62" cy="49" r="3.8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
            <circle cx="71" cy="49" r="3.8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
            <circle cx="80" cy="49" r="3.8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
          </g>
        </svg>
      </div>
      <div className="cp2d-track" />
      <span className="cp2d-pos">{livery.locoLabel}</span>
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
            {!flip && !hasEngineInList && <LocoUnit livery={livery} flipped={true} />}

            {layout.map((code, i) => {
              const isEngineCode = /^(ENG|LOCO)$/i.test(code.trim())
              if (isEngineCode) {
                return <LocoUnit key={`${code}-${i}`} livery={livery} flipped={!flip} />
              }

              const active = selectedIdx === i
              const posNum = flip ? layout.length - i : i + 1
              const badge = coachTypeBadge(code)

              if (livery.pngKey) {
                return (
                  <div className="cp2d-unit" key={`${code}-${i}`}>
                    <button
                      type="button"
                      role="listitem"
                      aria-pressed={active}
                      className={'cp2d-img-car' + (active ? ' is-active' : '')}
                      title={`${code} · ${badge.short} · ${coachName(code)} (Position ${posNum})`}
                      onClick={() => onSelectCoach(i)}
                    >
                      <img
                        src={`/sprites2d/${livery.pngKey}_coach.png`}
                        alt={`${code} ${badge.short}`}
                        draggable={false}
                      />
                      <span
                        className={'cp2d-img-badge' + (active ? ' is-active' : '')}
                        style={{ borderColor: active ? '#1d4ed8' : badge.color }}
                      >
                        <b>{code}</b>
                        <small style={{ color: active ? '#dbeafe' : badge.color }}>
                          {badge.short}
                        </small>
                      </span>
                    </button>
                    <div className="cp2d-track" />
                    <span className={'cp2d-pos' + (active ? ' is-active' : '')}>#{posNum}</span>
                  </div>
                )
              }

              return (
                <div className="cp2d-unit" key={`${code}-${i}`}>
                  <button
                    type="button"
                    role="listitem"
                    aria-pressed={active}
                    className={'cp2d-car' + (active ? ' is-active' : '')}
                    title={`${code} · ${badge.short} · ${coachName(code)} (Position ${posNum})`}
                    onClick={() => onSelectCoach(i)}
                  >
                    <svg viewBox="0 0 78 54" width="78" height="54">
                      <rect x="16" y="11.5" width="17" height="3" rx="1.5" fill="#64748b" />
                      <rect x="45" y="11.5" width="17" height="3" rx="1.5" fill="#64748b" />
                      <rect
                        className="cp2d-stroke"
                        x="1.5"
                        y="13.8"
                        width="75"
                        height="26.5"
                        rx="5.5"
                        fill={livery.coachBody}
                        stroke="#334155"
                        strokeWidth="1.35"
                      />
                      <path
                        d="M2.6 17.6 Q2.6 14.5 6.4 14.5 L71.6 14.5 Q75.4 14.5 75.4 17.6 Z"
                        fill={livery.coachRoof}
                      />
                      <rect x="9.5" y="18.4" width="59" height="7" rx="2" fill={livery.coachWin} opacity="0.9" />
                      <rect x="2.2" y="29.5" width="73.6" height="4.4" fill={livery.coachStripe} />
                      <rect x="2.2" y="34.2" width="73.6" height="5.4" rx="1.2" fill={livery.coachSkirt} />
                      <rect
                        x="19"
                        y="22.8"
                        width="40"
                        height="16.5"
                        rx="4"
                        fill={active ? '#2563eb' : '#ffffff'}
                        stroke={active ? '#1d4ed8' : badge.color}
                        strokeWidth="1.25"
                      />
                      <text
                        x="39"
                        y="32.2"
                        textAnchor="middle"
                        fontSize="10.2"
                        fontWeight="900"
                        fill={active ? '#ffffff' : '#0f172a'}
                      >
                        {code}
                      </text>
                      <text
                        x="39"
                        y="37.7"
                        textAnchor="middle"
                        fontSize="5.6"
                        fontWeight="800"
                        fill={active ? '#dbeafe' : badge.color}
                      >
                        {badge.short}
                      </text>
                      <rect x="4.5" y="40.2" width="69" height="3" rx="1" fill="#1e293b" />
                      <circle cx="12.8" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                      <circle cx="22.8" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                      <circle cx="55.2" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                      <circle cx="65.2" cy="49" r="3.7" fill="#0f172a" stroke="#cbd5e1" strokeWidth="1.2" />
                    </svg>
                  </button>
                  <div className="cp2d-track" />
                  <span className={'cp2d-pos' + (active ? ' is-active' : '')}>#{posNum}</span>
                </div>
              )
            })}

            {flip && !hasEngineInList && <LocoUnit livery={livery} flipped={false} />}
          </div>
        </div>
      </div>
    </div>
  )
}
