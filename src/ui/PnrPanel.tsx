import { useState } from 'react'
import { LoaderCircle, Ticket } from 'lucide-react'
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
      <p className="lead">Enter your 10-digit PNR number to check live passenger, coach, and chart status.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void checkPnr()
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '10px 0 14px' }}
      >
        <input
          type="text"
          inputMode="numeric"
          maxLength={10}
          placeholder="10-digit PNR number"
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

      {result !== null && (
        <div
          style={{
            padding: 12,
            borderRadius: 12,
            border: '1px solid var(--stroke)',
            background: 'var(--surface)',
            fontSize: 12.5,
            overflowX: 'auto',
            marginBottom: 14,
          }}
        >
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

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
