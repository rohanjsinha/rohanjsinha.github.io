import { useEffect, useState } from 'react'
import { ChevronRight, LoaderCircle, Ticket, TrainFront, Users } from 'lucide-react'
import { numbered } from '../core/catalog'
import { lokoApi } from '../core/lokoTools'
import { boardingDay, railTrip, validDate, type RailTrip } from '../core/passport'
import { Heading } from './common'
import { useApp } from './controller'

type CachedPnr = { pnr: string; data: unknown; checkedAt: number }

function readPnrCache(): CachedPnr[] {
  try {
    const raw = localStorage.getItem('mytrainlive:pnr-cache')
    return raw ? (JSON.parse(raw) as CachedPnr[]) : []
  } catch {
    return []
  }
}

function asObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null
}

function str(v: unknown): string {
  return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''
}

function extractTrainNo(v: unknown): string {
  const s = str(v).trim()
  const m = s.match(/\b(\d{4,5})\b/)
  return m ? m[1] : s
}

function extractStationCode(v: unknown): string {
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const o = v as Record<string, unknown>
    return extractStationCode(o.code ?? o.stationCode ?? o.station_code ?? o.id)
  }
  const s = str(v).trim().toUpperCase()
  const m = s.match(/^([A-Z]{1,6})\b/)
  return m ? m[1] : s
}

function normalizePnrDate(raw: string): string {
  const s = raw.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(s) && validDate(s, '9999-12-31')) return s
  const dmy = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/)
  if (dmy) {
    const iso = `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`
    if (validDate(iso, '9999-12-31')) return iso
  }
  const parsed = Date.parse(s)
  if (Number.isFinite(parsed)) {
    const iso = new Date(parsed).toISOString().slice(0, 10)
    if (validDate(iso, '9999-12-31')) return iso
  }
  return boardingDay()
}

function unwrapPayload(data: unknown): Record<string, unknown> | null {
  const initial = asObj(data)
  if (!initial) return null
  let cur: Record<string, unknown> = initial
  for (let i = 0; i < 3; i++) {
    const next: Record<string, unknown> | null =
      asObj(cur.data) ?? asObj(cur.result) ?? asObj(cur.pnrDetails) ?? asObj(cur.pnr_details)
    if (!next) break
    cur = next
  }
  return cur
}

export function extractPnrMeta(data: unknown) {
  const payload = unwrapPayload(data)
  if (!payload) return null
  const trainObj = asObj(payload.train)
  const trainNo = extractTrainNo(
    payload.trainNumber ??
      payload.train_number ??
      payload.train_no ??
      payload.trainNo ??
      payload.TrainNo ??
      payload.TrainNumber ??
      payload.trainNum ??
      trainObj?.number ??
      trainObj?.num ??
      trainObj?.trainNumber,
  )
  const trainName = str(
    payload.trainName ?? payload.train_name ?? payload.TrainName ?? trainObj?.name,
  ).trim()
  const from = extractStationCode(
    payload.boardingPoint ??
      payload.boarding_point ??
      payload.boarding_station ??
      payload.sourceStation ??
      payload.fromStation ??
      payload.from_station ??
      payload.from ??
      payload.src ??
      payload.SourceStation,
  )
  const to = extractStationCode(
    payload.reservationUpto ??
      payload.reservation_upto ??
      payload.destinationStation ??
      payload.toStation ??
      payload.to_station ??
      payload.to ??
      payload.dest ??
      payload.destination ??
      payload.DestinationStation,
  )
  const doj = str(
    payload.dateOfJourney ??
      payload.date_of_journey ??
      payload.doj ??
      payload.journeyDate ??
      payload.boardingDate ??
      payload.departureDate ??
      payload.DateOfJourney,
  ).trim()
  return { payload, trainNo, trainName, from, to, doj }
}

export function syncPnrDataToPassport(
  data: unknown,
  saveTrip: (before: RailTrip | undefined, after: RailTrip) => void,
): boolean {
  const meta = extractPnrMeta(data)
  if (!meta || !meta.trainNo) return false
  const train = numbered.get(meta.trainNo)
  if (!train || train.stops.length < 2) return false
  let fromIdx = meta.from ? train.stops.findIndex(([code]) => code === meta.from) : -1
  let toIdx = meta.to
    ? train.stops.findIndex(([code], idx) => code === meta.to && idx > (fromIdx >= 0 ? fromIdx : -1))
    : -1
  if (fromIdx < 0) fromIdx = 0
  if (toIdx <= fromIdx) toIdx = train.stops.length - 1
  const date = normalizePnrDate(meta.doj)
  try {
    saveTrip(undefined, railTrip(train, fromIdx, toIdx, date))
    return true
  } catch {
    // Already logged or invalid distance
    return false
  }
}

export function syncPnrCacheToPassport(
  saveTrip: (before: RailTrip | undefined, after: RailTrip) => void,
): number {
  let added = 0
  for (const item of readPnrCache()) {
    if (syncPnrDataToPassport(item.data, saveTrip)) added++
  }
  return added
}

function formatPassengerStatus(row: Record<string, unknown>, kind: 'booking' | 'current'): string {
  const direct =
    kind === 'booking'
      ? str(row.bookingStatusDetails ?? row.bookingStatus ?? row.booking_status)
      : str(row.currentStatusDetails ?? row.currentStatus ?? row.current_status)
  if (direct) return direct
  const parts =
    kind === 'booking'
      ? [
          str(row.bookingStatusNew ?? row.booking_status_code),
          str(row.bookingCoachId ?? row.bookingCoach ?? row.coach),
          str(row.bookingBerthNo ?? row.bookingBerth ?? row.berth),
          str(row.bookingBerthCode),
          str(row.quota ?? row.bookingQuota),
        ]
      : [
          str(row.currentStatusNew ?? row.current_status_code),
          str(row.currentCoachId ?? row.currentCoach ?? row.coach),
          str(row.currentBerthNo ?? row.currentBerth ?? row.berth),
        ]
  return parts.filter(Boolean).join('/')
}

function DetailCell({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
      <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 500 }}>{label}</span>
      <span
        style={{
          fontSize: 12.5,
          fontWeight: 650,
          color: 'var(--ink)',
          fontVariantNumeric: 'tabular-nums',
          wordBreak: 'break-word',
        }}
      >
        {value || '—'}
      </span>
    </div>
  )
}

function PnrStatusCards({ pnr, data }: { pnr: string; data: unknown }) {
  const payload = unwrapPayload(data)
  if (!payload) return null

  const meta = extractPnrMeta(data)
  const trainNo = meta?.trainNo || ''
  const trainName = meta?.trainName || ''
  const from =
    extractStationCode(
      payload.from ?? payload.sourceStation ?? payload.fromStation ?? payload.from_station,
    ) ||
    meta?.from ||
    ''
  const to =
    extractStationCode(
      payload.to ?? payload.destinationStation ?? payload.toStation ?? payload.to_station,
    ) ||
    meta?.to ||
    ''
  const boardingPoint =
    extractStationCode(
      payload.boardingPoint ?? payload.boarding_point ?? payload.boarding_station,
    ) || from
  const reservedUpto =
    extractStationCode(
      payload.reservationUpto ?? payload.reservedUpto ?? payload.reservation_upto,
    ) || to
  const doj = meta?.doj || ''
  const cls = str(
    payload.journeyClass ?? payload.class ?? payload.travelClass ?? payload.JourneyClass,
  ).trim()
  const chart = str(
    payload.chartStatus ??
      payload.chart_status ??
      payload.chartingStatus ??
      (payload.chartPrepared === true
        ? 'Chart Prepared'
        : payload.chartPrepared === false
          ? 'Chart Not Prepared'
          : ''),
  ).trim()
  const totalFare = str(
    payload.ticketFare ?? payload.totalFare ?? payload.fare ?? payload.total_fare,
  ).trim()
  const remarks = str(payload.remarks ?? payload.remark ?? payload.info).trim()
  const trainStatus = str(
    payload.trainStatus ?? payload.train_status ?? payload.TrainStatus,
  ).trim()
  const passengersRaw = payload.passengerList ?? payload.passengers ?? payload.passenger_list
  const passengers = Array.isArray(passengersRaw) ? passengersRaw : []

  const cardStyle = {
    padding: 12,
    borderRadius: 12,
    border: '1px solid var(--stroke)',
    background: 'var(--surface)',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 10,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
      {/* 1. Train & Journey Details */}
      <div className="card" style={cardStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 650,
              fontSize: 13.5,
              minWidth: 0,
            }}
          >
            <TrainFront size={15} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {trainNo || trainName ? `${trainNo} ${trainName}`.trim() : `PNR ${pnr}`}
            </span>
          </span>
          {cls && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'var(--pill)',
                color: 'var(--ink)',
                flexShrink: 0,
              }}
            >
              {cls}
            </span>
          )}
        </div>

        {(from || to) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: 10,
              background: 'var(--pill)',
              fontSize: 13,
              fontWeight: 650,
            }}
          >
            <span>{from || '—'}</span>
            <span style={{ color: 'var(--muted)', fontSize: 12 }}>→</span>
            <span>{to || '—'}</span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <DetailCell label="Boarding Date" value={doj} />
          <DetailCell label="Class" value={cls} />
          <DetailCell label="Boarding Point" value={boardingPoint} />
          <DetailCell label="Reserved Upto" value={reservedUpto} />
        </div>
      </div>

      {/* 2. Passengers Table Card */}
      {passengers.length > 0 && (
        <div className="card" style={cardStyle}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12.5,
              fontWeight: 650,
            }}
          >
            <Users size={14} />
            Passengers ({passengers.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {passengers.map((p, idx) => {
              const row = asObj(p) ?? {}
              const booking = formatPassengerStatus(row, 'booking')
              const current = formatPassengerStatus(row, 'current')
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--pill)',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
                    Passenger {idx + 1}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <DetailCell label="Booking Status" value={booking} />
                    <DetailCell label="Current Status" value={current || booking} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 3. Fare & Status Card */}
      {(totalFare || chart || remarks || trainStatus) && (
        <div className="card" style={cardStyle}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <DetailCell
              label="Total Fare"
              value={totalFare ? (totalFare.startsWith('₹') ? totalFare : `₹${totalFare}`) : '—'}
            />
            <DetailCell label="Charting Status" value={chart} />
            <DetailCell label="Train Status" value={trainStatus} />
            <DetailCell label="Remarks" value={remarks} />
          </div>
        </div>
      )}
    </div>
  )
}

export function PnrPanel() {
  const a = useApp()
  const [pnr, setPnr] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [result, setResult] = useState<unknown>(null)
  const [recent, setRecent] = useState<CachedPnr[]>(readPnrCache)

  useEffect(() => {
    syncPnrCacheToPassport(a.passport.save)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function syncPnrToSavedAndPassport(data: unknown) {
    const meta = extractPnrMeta(data)
    if (!meta || !meta.trainNo) return

    // 1. Add train to Saved (favourites) if not already saved
    if (!a.saved.includes(meta.trainNo)) {
      a.bookmark(meta.trainNo)
    }

    // 2. Add journey to Rail Passport if train exists in catalog
    syncPnrDataToPassport(data, a.passport.save)
  }

  async function checkPnr(targetPnr?: string) {
    const code = (targetPnr ?? pnr).trim()
    setErr('')
    if (!/^\d{10}$/.test(code)) {
      setErr('Enter a valid 10-digit PNR number.')
      return
    }
    setBusy(true)
    setResult(null)
    try {
      const res = await lokoApi.pnrDetails(code)
      if (!res.ok) {
        setErr(res.error || 'Could not fetch PNR status.')
        return
      }
      setResult(res.data)
      syncPnrToSavedAndPassport(res.data)
      try {
        const next = [
          { pnr: code, data: res.data, checkedAt: Date.now() },
          ...readPnrCache().filter((x) => x.pnr !== code),
        ].slice(0, 10)
        localStorage.setItem('mytrainlive:pnr-cache', JSON.stringify(next))
        setRecent(next)
      } catch {
        // ignore storage quota errors
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Heading title="PNR Check" />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void checkPnr()
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '8px 0 14px' }}
      >
        <input
          type="text"
          inputMode="numeric"
          maxLength={10}
          placeholder="Enter 10-digit PNR number"
          value={pnr}
          onChange={(e) => setPnr(e.target.value.replace(/\D/g, '').slice(0, 10))}
          style={{
            padding: '10px 12px',
            borderRadius: 12,
            border: '1px solid var(--stroke)',
            background: 'var(--surface)',
            color: 'var(--ink)',
            fontSize: 14,
          }}
        />
        {err && (
          <p className="note" style={{ color: '#d6334a', margin: 0 }}>
            {err}
          </p>
        )}
        <button
          type="submit"
          className="primary wide"
          disabled={busy}
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, margin: 0 }}
        >
          {busy ? <LoaderCircle className="spin" size={16} /> : <Ticket size={16} />}
          <span>{busy ? 'Checking PNR…' : 'Check PNR Status'}</span>
        </button>
      </form>

      {result !== null && <PnrStatusCards pnr={pnr} data={result} />}

      {recent.length > 0 && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
          <Heading title="Recent PNRs" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recent.map((item) => {
              const extracted = extractPnrMeta(item.data)
              const meta = extracted
                ? [
                    extracted.trainNo,
                    extracted.from && extracted.to ? `${extracted.from} → ${extracted.to}` : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : ''
              const active = pnr === item.pnr

              return (
                <button
                  key={item.pnr}
                  type="button"
                  onClick={() => {
                    setPnr(item.pnr)
                    setResult(item.data)
                    setErr('')
                    syncPnrToSavedAndPassport(item.data)
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: `1px solid ${active ? 'var(--blue)' : 'var(--stroke)'}`,
                    background: 'var(--surface)',
                    color: 'var(--ink)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      background: 'var(--pill)',
                      color: 'var(--ink)',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Ticket size={15} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span
                      style={{
                        fontSize: 13.5,
                        fontWeight: 650,
                        letterSpacing: '0.02em',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.pnr}
                    </span>
                    {meta && (
                      <span
                        style={{
                          fontSize: 12,
                          color: 'var(--muted)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {meta}
                      </span>
                    )}
                  </span>
                  <ChevronRight size={16} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                </button>
              )
            })}
          </div>
        </section>
      )}
    </>
  )
}
