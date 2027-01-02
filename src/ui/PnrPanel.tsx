import { useState } from 'react'
import { LoaderCircle, Ticket, TrainFront, Users } from 'lucide-react'
import { lokoApi } from '../core/lokoTools'
import { Heading } from './common'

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

function PnrStatusCards({ pnr, data }: { pnr: string; data: unknown }) {
  const root = asObj(data)
  const payload = asObj(root?.data) ?? root
  if (!payload) return null

  const trainNo = str(payload.trainNumber ?? payload.train_no ?? payload.trainNo)
  const trainName = str(payload.trainName ?? payload.train_name)
  const from = str(payload.sourceStation ?? payload.from ?? payload.boardingPoint ?? payload.from_station)
  const to = str(payload.destinationStation ?? payload.to ?? payload.reservationUpto ?? payload.to_station)
  const doj = str(payload.dateOfJourney ?? payload.doj ?? payload.journeyDate)
  const cls = str(payload.journeyClass ?? payload.class ?? payload.travelClass)
  const chart = str(payload.chartStatus ?? payload.chart_status ?? (payload.chartPrepared ? 'Chart Prepared' : ''))
  const passengers = Array.isArray(payload.passengerList ?? payload.passengers)
    ? ((payload.passengerList ?? payload.passengers) as unknown[])
    : []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
      <div
        className="card"
        style={{
          padding: 12,
          borderRadius: 12,
          border: '1px solid var(--stroke)',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 650, fontSize: 13.5 }}>
            <TrainFront size={15} />
            {trainNo || trainName ? `${trainNo} ${trainName}`.trim() : `PNR ${pnr}`}
          </span>
          {chart && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'var(--pill)',
                color: 'var(--ink)',
              }}
            >
              {chart}
            </span>
          )}
        </div>
        {(from || to) && (
          <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
            {from || '—'} → {to || '—'}
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 12, color: 'var(--muted)' }}>
          {doj && <span>Date: {doj}</span>}
          {cls && <span>Class: {cls}</span>}
        </div>
      </div>

      {passengers.length > 0 && (
        <div
          className="card"
          style={{
            padding: 12,
            borderRadius: 12,
            border: '1px solid var(--stroke)',
            background: 'var(--surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 650 }}>
            <Users size={14} />
            Passengers ({passengers.length})
          </div>
          {passengers.map((p, idx) => {
            const row = asObj(p) ?? {}
            const booking = str(row.bookingStatus ?? row.booking_status ?? row.bookingBerthCode)
            const current = str(row.currentStatus ?? row.current_status ?? row.currentBerthCode)
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '6px 8px',
                  borderRadius: 8,
                  background: 'var(--pill)',
                  fontSize: 12.5,
                }}
              >
                <span style={{ fontWeight: 600 }}>P{idx + 1}</span>
                <span>{current || booking || '—'}</span>
                {booking && current && booking !== current && (
                  <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>Booked: {booking}</span>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function PnrPanel() {
  const [pnr, setPnr] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [result, setResult] = useState<unknown>(null)
  const [recent, setRecent] = useState<CachedPnr[]>(readPnrCache)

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
        <>
          <Heading title="Recent PNRs" />
          <div className="rows">
            {recent.map((item) => (
              <button
                key={item.pnr}
                type="button"
                className="row"
                onClick={() => {
                  setPnr(item.pnr)
                  setResult(item.data)
                  setErr('')
                }}
              >
                <Ticket size={15} />
                <span>{item.pnr}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
