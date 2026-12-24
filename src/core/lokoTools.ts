// Unified browser client for the remaining Loko API endpoints (https://lokox.devh.in).
// Only called on explicit user actions with light spacing & clean error messages.

const API_BASE = 'https://lokox.devh.in/api/v1/'
const HEALTH_URL = 'https://lokox.devh.in/api/health'

export type LokoResult = {
  ok: boolean
  status: number
  elapsedMs: number
  url: string
  data?: unknown
  error?: string
  blocked?: boolean
}

let lastCall = 0

async function waitSlot() {
  const gap = 280 - (Date.now() - lastCall)
  if (gap > 0) await new Promise((resolve) => setTimeout(resolve, gap))
  lastCall = Date.now()
}

export async function callLoko(
  path: string,
  options?: {
    method?: 'GET' | 'POST'
    query?: Record<string, string | number | boolean | undefined>
    body?: Record<string, unknown>
    fullUrl?: string
  },
): Promise<LokoResult> {
  const method = options?.method ?? (options?.body ? 'POST' : 'GET')
  const urlObj = new URL(options?.fullUrl ?? API_BASE + path.replace(/^\//, ''))
  if (options?.query) {
    for (const [k, v] of Object.entries(options.query)) {
      if (v !== undefined && String(v).trim() !== '') {
        urlObj.searchParams.set(k, String(v).trim())
      }
    }
  }
  const url = urlObj.toString()
  await waitSlot()
  const started = performance.now()
  try {
    const res = await fetch(url, {
      method,
      headers: options?.body ? { 'Content-Type': 'application/json' } : undefined,
      body: options?.body ? JSON.stringify(options.body) : undefined,
      signal: AbortSignal.timeout(15_000),
      referrerPolicy: 'no-referrer',
      credentials: 'omit',
    })
    const elapsedMs = Math.round(performance.now() - started)
    const text = await res.text()
    const trimmed = text.trim()

    if (trimmed === 'Have a nice day!') {
      return {
        ok: false,
        status: res.status,
        elapsedMs,
        url,
        blocked: true,
        error:
          'Loko ne is request ko block kiya ("Have a nice day!"). Yeh API normal phone/PC browser se chalti hai (cloud/VPN/proxy IP ya rate limit par block hota hai).',
      }
    }

    let parsed: unknown = trimmed
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      // Leave raw text when response is not JSON
    }

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        elapsedMs,
        url,
        data: parsed,
        error:
          res.status === 429
            ? 'Rate limit hit (429). Kripya kuch second ruk kar dobara try karein.'
            : `Request failed (HTTP ${res.status})`,
      }
    }

    return { ok: true, status: res.status, elapsedMs, url, data: parsed }
  } catch (err) {
    const elapsedMs = Math.round(performance.now() - started)
    return {
      ok: false,
      status: 0,
      elapsedMs,
      url,
      error: err instanceof Error ? err.message : 'Network error. Connection check karein.',
    }
  }
}

export const lokoApi = {
  // 1. PNR & Alerts
  pnrDetails: (pnr: string) => callLoko('pnr-details', { method: 'POST', body: { pnr } }),
  pnrAddTelegram: (pnr: string) =>
    callLoko('pnr/add-telegram', { method: 'POST', body: { pnr } }),
  pnrAddEmail: (pnr: string, email: string) =>
    callLoko('pnr/add-email', { method: 'POST', body: { pnr, email } }),
  pnrMailVerify: (id: string) =>
    callLoko(`pnr/mail-verify/${encodeURIComponent(id)}`, { method: 'POST', body: {} }),

  // 2. Journeys & Connections
  journey: (from: string, to: string, date?: string, max_changes?: string) =>
    callLoko('journey', { query: { from, to, date, max_changes } }),
  connection: (
    train1: string,
    train2: string,
    station: string,
    date?: string,
  ) => callLoko('connection', { query: { train1, train2, station, date } }),
  spot: (lat: string, lon: string, radius?: string) =>
    callLoko('spot', { query: { lat, lon, radius } }),

  // 3. Trains — Extra Insights
  predict: (trainNo: string, date?: string) =>
    callLoko(`train/${encodeURIComponent(trainNo)}/predict`, { query: { date } }),
  punctuality: (trainNo: string) =>
    callLoko(`train/${encodeURIComponent(trainNo)}/punctuality`),
  delays: (trainNo: string) =>
    callLoko(`train/${encodeURIComponent(trainNo)}/delays`),
  encounters: (trainNo: string, date?: string) =>
    callLoko(`train/${encodeURIComponent(trainNo)}/encounters`, { query: { date } }),
  nostop: (train: string, from: string, to: string, date?: string) =>
    callLoko('train/live/nostop', { method: 'POST', body: { train, from, to, date } }),
  trainFacts: (trainNo: string) =>
    callLoko(`train/${encodeURIComponent(trainNo)}/facts`),
  trainRoute: (trainNo: string) =>
    callLoko(`train/${encodeURIComponent(trainNo)}/route`),
  liveTrainRuns: (trainNo: string) =>
    callLoko(`live/train/${encodeURIComponent(trainNo)}`),

  // 4. Network Rankings & Records
  exceptionsSummary: () => callLoko('live/exceptions/summary'),
  lateStarts: () => callLoko('network/late_starts'),
  networkPunctuality: () => callLoko('network/punctuality'),
  networkRecords: () => callLoko('network/records'),

  // 5. Stations — Extra Live Data
  stationBoard: (code: string, show?: string, limit?: string) =>
    callLoko(`station/${encodeURIComponent(code.toUpperCase())}/board`, {
      query: { show, limit },
    }),
  stationSchedule: (station: string) =>
    callLoko('station/schedule', { method: 'POST', body: { station: station.toUpperCase() } }),
  stationFacts: (code: string) =>
    callLoko(`station/${encodeURIComponent(code.toUpperCase())}/facts`),
  stationReach: (code: string, hours?: string) =>
    callLoko(`station/${encodeURIComponent(code.toUpperCase())}/reach`, {
      query: { hours },
    }),
  stationCoords: (code: string) =>
    callLoko(`station/coords/${encodeURIComponent(code.toUpperCase())}`),
  stationsNear: (lat?: string, lon?: string, station?: string, radius?: string) =>
    callLoko('stations/near', { query: { lat, lon, station, radius } }),

  // 6. Search Helpers
  searchStation: (q: string) => callLoko('search/station', { query: { q } }),
  searchTrain: (q: string) => callLoko('search/train', { query: { q } }),
  resolveNames: (stations: string[], trains: string[]) =>
    callLoko('resolve/names', { method: 'POST', body: { stations, trains } }),

  // 7. Cell Towers & Map
  cellLookup: (mcc: number, mnc: number, lac: number, cid: number) =>
    callLoko('celltower/cell', { method: 'POST', body: { mcc, mnc, lac, cid } }),
  cellRadius: (lat: number, lon: number, radius?: number) =>
    callLoko('celltower/radius', { method: 'POST', body: { lat, lon, radius } }),
  cellUpload: (cells: unknown[]) =>
    callLoko('celltower/upload', { method: 'POST', body: { cells } }),
  mapStyle: () => callLoko('map/style.json'),
  mapTileUrl: (z: string, x: string, y: string) =>
    `${API_BASE}map/tiles/${encodeURIComponent(z)}/${encodeURIComponent(x)}/${encodeURIComponent(y)}`,

  // 8. Service Utility
  health: () => callLoko('', { fullUrl: HEALTH_URL, method: 'GET' }),
  contact: (name: string, email: string, message: string) =>
    callLoko('contact', { method: 'POST', body: { name, email, message } }),
}
