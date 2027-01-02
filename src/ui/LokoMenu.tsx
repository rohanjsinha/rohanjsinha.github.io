import { useEffect, useState } from 'react'
import {
  Activity,
  BarChart3,
  Building2,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Loader2,
  Radio,
  Search,
  Send,
  Ticket,
  TrainFront,
  X,
} from 'lucide-react'
import { lokoApi, type LokoResult } from '../core/lokoTools'
import { useApp } from './controller'
import './loko.css'

type CategoryId =
  | 'pnr'
  | 'journeys'
  | 'trains'
  | 'network'
  | 'stations'
  | 'search'
  | 'towers'
  | 'service'

type FieldDef = {
  key: string
  label: string
  placeholder?: string
  defaultValue?: string
  type?: 'text' | 'number' | 'date' | 'email' | 'select' | 'textarea'
  options?: { value: string; label: string }[]
}

type ToolDef = {
  id: string
  label: string
  endpoint: string
  description: string
  fields: FieldDef[]
  run: (v: Record<string, string>) => Promise<LokoResult>
  link?: (v: Record<string, string>) => string
}

type CategoryDef = {
  id: CategoryId
  label: string
  short: string
  icon: typeof Ticket
  tools: ToolDef[]
}

const todayIst = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date())

function makeCategories(defaultTrain: string, defaultStation: string): CategoryDef[] {
  const date = todayIst()
  return [
    {
      id: 'pnr',
      label: 'PNR & Alerts',
      short: 'PNR',
      icon: Ticket,
      tools: [
        {
          id: 'pnr-details',
          label: 'PNR Status',
          endpoint: 'POST /api/v1/pnr-details',
          description: '10-digit PNR se passenger, coach, berth aur chart status check karein.',
          fields: [
            { key: 'pnr', label: 'PNR Number', placeholder: '10-digit PNR', defaultValue: '' },
          ],
          run: (v) => lokoApi.pnrDetails(v.pnr || ''),
        },
        {
          id: 'pnr-telegram',
          label: 'Telegram Alert',
          endpoint: 'POST /api/v1/pnr/add-telegram',
          description: 'PNR status changes ke live Telegram updates ka bot link banayein.',
          fields: [
            { key: 'pnr', label: 'PNR Number', placeholder: '10-digit PNR', defaultValue: '' },
          ],
          run: (v) => lokoApi.pnrAddTelegram(v.pnr || ''),
        },
        {
          id: 'pnr-email',
          label: 'Email Alert',
          endpoint: 'POST /api/v1/pnr/add-email',
          description: 'PNR status updates directly email par paane ke liye subscribe karein.',
          fields: [
            { key: 'pnr', label: 'PNR Number', placeholder: '10-digit PNR', defaultValue: '' },
            {
              key: 'email',
              label: 'Email Address',
              type: 'email',
              placeholder: 'you@example.com',
              defaultValue: '',
            },
          ],
          run: (v) => lokoApi.pnrAddEmail(v.pnr || '', v.email || ''),
        },
        {
          id: 'pnr-verify',
          label: 'Verify Email',
          endpoint: 'POST /api/v1/pnr/mail-verify/{id}',
          description: 'Email confirmation ID submit karke PNR email alerts enable karein.',
          fields: [{ key: 'id', label: 'Verification ID', placeholder: 'ID from email link' }],
          run: (v) => lokoApi.pnrMailVerify(v.id || ''),
        },
      ],
    },
    {
      id: 'journeys',
      label: 'Journeys',
      short: 'Journey',
      icon: GitBranch,
      tools: [
        {
          id: 'journey',
          label: 'Train Chains',
          endpoint: 'GET /api/v1/journey',
          description: 'Direct trains aur up to 3 train changes ke saath best routes dhoondhein.',
          fields: [
            { key: 'from', label: 'From Station', defaultValue: defaultStation || 'NDLS' },
            { key: 'to', label: 'To Station', defaultValue: 'HWH' },
            { key: 'date', label: 'Date', type: 'date', defaultValue: date },
            {
              key: 'max_changes',
              label: 'Max Changes',
              type: 'select',
              defaultValue: '2',
              options: [
                { value: '0', label: 'Direct (0)' },
                { value: '1', label: 'Up to 1' },
                { value: '2', label: 'Up to 2' },
                { value: '3', label: 'Up to 3' },
              ],
            },
          ],
          run: (v) => lokoApi.journey(v.from, v.to, v.date, v.max_changes),
        },
        {
          id: 'connection',
          label: 'Connection Check',
          endpoint: 'GET /api/v1/connection',
          description: 'Two connecting trains ke beech next train pakadne ke chances check karein.',
          fields: [
            { key: 'train1', label: 'Incoming Train', defaultValue: defaultTrain || '12302' },
            { key: 'train2', label: 'Next Train', defaultValue: '12314' },
            { key: 'station', label: 'Transfer Station', defaultValue: 'CNB' },
            { key: 'date', label: 'Date', type: 'date', defaultValue: date },
          ],
          run: (v) => lokoApi.connection(v.train1, v.train2, v.station, v.date),
        },
        {
          id: 'spot',
          label: 'Spot Trains',
          endpoint: 'GET /api/v1/spot',
          description: 'Kisi exact latitude/longitude ke paas se guzarne wali trains dhoondhein.',
          fields: [
            { key: 'lat', label: 'Latitude', defaultValue: '28.6419' },
            { key: 'lon', label: 'Longitude', defaultValue: '77.2194' },
            { key: 'radius', label: 'Radius (km)', type: 'number', defaultValue: '10' },
          ],
          run: (v) => lokoApi.spot(v.lat, v.lon, v.radius),
        },
      ],
    },
    {
      id: 'trains',
      label: 'Train Insights',
      short: 'Insights',
      icon: TrainFront,
      tools: [
        {
          id: 'predict',
          label: 'Delay Forecast',
          endpoint: 'GET /api/v1/train/{no}/predict',
          description: 'Aage ke har stop ka low, likely aur high expected delay forecast.',
          fields: [
            { key: 'trainNo', label: 'Train Number', defaultValue: defaultTrain || '12301' },
            { key: 'date', label: 'Date', type: 'date', defaultValue: date },
          ],
          run: (v) => lokoApi.predict(v.trainNo, v.date),
        },
        {
          id: 'punctuality',
          label: 'Punctuality',
          endpoint: 'GET /api/v1/train/{no}/punctuality',
          description: 'Stop, weekday aur month-wise usual delay pattern.',
          fields: [
            { key: 'trainNo', label: 'Train Number', defaultValue: defaultTrain || '12301' },
          ],
          run: (v) => lokoApi.punctuality(v.trainNo),
        },
        {
          id: 'delays',
          label: 'Delay History',
          endpoint: 'GET /api/v1/train/{no}/delays',
          description: 'Day-by-day past runs aur recorded arrival delays.',
          fields: [
            { key: 'trainNo', label: 'Train Number', defaultValue: defaultTrain || '12301' },
          ],
          run: (v) => lokoApi.delays(v.trainNo),
        },
        {
          id: 'encounters',
          label: 'Trains Met',
          endpoint: 'GET /api/v1/train/{no}/encounters',
          description: 'Raste mein kaun si trains cross ya overtake hongi.',
          fields: [
            { key: 'trainNo', label: 'Train Number', defaultValue: defaultTrain || '12301' },
            { key: 'date', label: 'Date', type: 'date', defaultValue: date },
          ],
          run: (v) => lokoApi.encounters(v.trainNo, v.date),
        },
        {
          id: 'nostop',
          label: 'Non-stop Passed',
          endpoint: 'POST /api/v1/train/live/nostop',
          description: 'Do halts ke beech bina ruke pass kiye gaye stations ki list.',
          fields: [
            { key: 'train', label: 'Train Number', defaultValue: defaultTrain || '12301' },
            { key: 'from', label: 'From Stop', defaultValue: 'CNB' },
            { key: 'to', label: 'To Stop', defaultValue: 'NDLS' },
            { key: 'date', label: 'Date', type: 'date', defaultValue: date },
          ],
          run: (v) => lokoApi.nostop(v.train, v.from, v.to, v.date),
        },
        {
          id: 'train-facts',
          label: 'Train Facts',
          endpoint: 'GET /api/v1/train/{no}/facts',
          description: 'Speed, halts, coaches aur running days ka complete summary.',
          fields: [
            { key: 'trainNo', label: 'Train Number', defaultValue: defaultTrain || '12301' },
          ],
          run: (v) => lokoApi.trainFacts(v.trainNo),
        },
        {
          id: 'train-route',
          label: 'Route GeoJSON',
          endpoint: 'GET /api/v1/train/{no}/route',
          description: 'Track geometry GeoJSON format mein fetch karein.',
          fields: [
            { key: 'trainNo', label: 'Train Number', defaultValue: defaultTrain || '12301' },
          ],
          run: (v) => lokoApi.trainRoute(v.trainNo),
        },
        {
          id: 'live-runs',
          label: 'Tracked Runs',
          endpoint: 'GET /api/v1/live/train/{no}',
          description: 'Ek train number ke sabhi active/tracked running dates dekhein.',
          fields: [
            { key: 'trainNo', label: 'Train Number', defaultValue: defaultTrain || '12301' },
          ],
          run: (v) => lokoApi.liveTrainRuns(v.trainNo),
        },
      ],
    },
    {
      id: 'network',
      label: 'Network',
      short: 'Network',
      icon: BarChart3,
      tools: [
        {
          id: 'exceptions-summary',
          label: 'Disruptions Count',
          endpoint: 'GET /api/v1/live/exceptions/summary',
          description: 'Aaj kitni trains cancelled, diverted, short-terminated ya rescheduled hain.',
          fields: [],
          run: () => lokoApi.exceptionsSummary(),
        },
        {
          id: 'late-starts',
          label: 'Late Starts',
          endpoint: 'GET /api/v1/network/late_starts',
          description: 'Jin trains ke incoming coaches already late aa rahe hain.',
          fields: [],
          run: () => lokoApi.lateStarts(),
        },
        {
          id: 'net-punctuality',
          label: '90-Day Ranking',
          endpoint: 'GET /api/v1/network/punctuality',
          description: 'Pichle 90 din ki best aur worst punctuality wali trains.',
          fields: [],
          run: () => lokoApi.networkPunctuality(),
        },
        {
          id: 'net-records',
          label: 'Rail Records',
          endpoint: 'GET /api/v1/network/records',
          description: 'India ke longest, fastest, slowest aur busiest trains/stations.',
          fields: [],
          run: () => lokoApi.networkRecords(),
        },
      ],
    },
    {
      id: 'stations',
      label: 'Stations',
      short: 'Stations',
      icon: Building2,
      tools: [
        {
          id: 'station-board',
          label: 'Live Board',
          endpoint: 'GET /api/v1/station/{code}/board',
          description: 'Time-window station board with current delays.',
          fields: [
            { key: 'code', label: 'Station Code', defaultValue: defaultStation || 'NDLS' },
            {
              key: 'show',
              label: 'Filter',
              type: 'select',
              defaultValue: 'departures',
              options: [
                { value: 'departures', label: 'Departures' },
                { value: 'arrivals', label: 'Arrivals' },
                { value: 'all', label: 'All' },
              ],
            },
            { key: 'limit', label: 'Limit', type: 'number', defaultValue: '15' },
          ],
          run: (v) => lokoApi.stationBoard(v.code, v.show, v.limit),
        },
        {
          id: 'station-schedule',
          label: 'Weekly Timetable',
          endpoint: 'POST /api/v1/station/schedule',
          description: 'Station par haftay mein aane wali saari trains.',
          fields: [{ key: 'code', label: 'Station Code', defaultValue: defaultStation || 'NDLS' }],
          run: (v) => lokoApi.stationSchedule(v.code),
        },
        {
          id: 'station-facts',
          label: 'Station Facts',
          endpoint: 'GET /api/v1/station/{code}/facts',
          description: 'Hour, train-type aur platform ke hisaab se traffic summary.',
          fields: [{ key: 'code', label: 'Station Code', defaultValue: defaultStation || 'NDLS' }],
          run: (v) => lokoApi.stationFacts(v.code),
        },
        {
          id: 'station-reach',
          label: 'Station Reach',
          endpoint: 'GET /api/v1/station/{code}/reach',
          description: 'Is station se X ghante mein kahan-kahan tak pahunch sakte hain.',
          fields: [
            { key: 'code', label: 'Station Code', defaultValue: defaultStation || 'NDLS' },
            { key: 'hours', label: 'Hours', type: 'number', defaultValue: '6' },
          ],
          run: (v) => lokoApi.stationReach(v.code, v.hours),
        },
        {
          id: 'station-coords',
          label: 'Coordinates',
          endpoint: 'GET /api/v1/station/coords/{code}',
          description: 'Station ka exact latitude aur longitude lookup.',
          fields: [{ key: 'code', label: 'Station Code', defaultValue: defaultStation || 'NDLS' }],
          run: (v) => lokoApi.stationCoords(v.code),
        },
        {
          id: 'stations-near',
          label: 'Nearby Stations',
          endpoint: 'GET /api/v1/stations/near',
          description: 'Lat/lon ya station code ke aas-paas ke railway stations.',
          fields: [
            { key: 'station', label: 'Station Code (optional)', defaultValue: defaultStation || 'NDLS' },
            { key: 'lat', label: 'Latitude (optional)', defaultValue: '' },
            { key: 'lon', label: 'Longitude (optional)', defaultValue: '' },
            { key: 'radius', label: 'Radius (km)', type: 'number', defaultValue: '15' },
          ],
          run: (v) => lokoApi.stationsNear(v.lat, v.lon, v.station, v.radius),
        },
      ],
    },
    {
      id: 'search',
      label: 'Search Helpers',
      short: 'Search+',
      icon: Search,
      tools: [
        {
          id: 'search-station',
          label: 'Live Station Search',
          endpoint: 'GET /api/v1/search/station',
          description: 'Typo-friendly live station autocomplete lookup.',
          fields: [{ key: 'q', label: 'Station Name / Code', defaultValue: 'delhi' }],
          run: (v) => lokoApi.searchStation(v.q),
        },
        {
          id: 'search-train',
          label: 'Live Train Search',
          endpoint: 'GET /api/v1/search/train',
          description: 'Number ya naam se live Loko train search.',
          fields: [{ key: 'q', label: 'Train Name / Number', defaultValue: 'rajdhani' }],
          run: (v) => lokoApi.searchTrain(v.q),
        },
        {
          id: 'resolve-names',
          label: 'Resolve Names',
          endpoint: 'POST /api/v1/resolve/names',
          description: 'Multiple station codes & train numbers ke naam ek saath resolve karein.',
          fields: [
            {
              key: 'stations',
              label: 'Station Codes (comma separated)',
              defaultValue: 'NDLS, HWH, CSMT, MAS',
            },
            {
              key: 'trains',
              label: 'Train Numbers (comma separated)',
              defaultValue: '12301, 12951, 22691',
            },
          ],
          run: (v) =>
            lokoApi.resolveNames(
              (v.stations || '')
                .split(',')
                .map((s) => s.trim().toUpperCase())
                .filter(Boolean),
              (v.trains || '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            ),
        },
      ],
    },
    {
      id: 'towers',
      label: 'Towers & Map',
      short: 'Towers',
      icon: Radio,
      tools: [
        {
          id: 'cell-radius',
          label: 'Towers in 8 km',
          endpoint: 'POST /api/v1/celltower/radius',
          description: 'Kisi point ke aas-paas mobile cell towers aur signal coverage dekhein.',
          fields: [
            { key: 'lat', label: 'Latitude', defaultValue: '28.6419' },
            { key: 'lon', label: 'Longitude', defaultValue: '77.2194' },
            { key: 'radius', label: 'Radius (km)', type: 'number', defaultValue: '8' },
          ],
          run: (v) => lokoApi.cellRadius(Number(v.lat), Number(v.lon), Number(v.radius || 8)),
        },
        {
          id: 'cell-lookup',
          label: 'Single Cell Tower',
          endpoint: 'POST /api/v1/celltower/cell',
          description: 'MCC / MNC / LAC / CID se ek specific tower ki location nikalen.',
          fields: [
            { key: 'mcc', label: 'MCC (India = 404/405)', type: 'number', defaultValue: '404' },
            { key: 'mnc', label: 'MNC', type: 'number', defaultValue: '10' },
            { key: 'lac', label: 'LAC', type: 'number', defaultValue: '1' },
            { key: 'cid', label: 'CID', type: 'number', defaultValue: '1' },
          ],
          run: (v) =>
            lokoApi.cellLookup(Number(v.mcc), Number(v.mnc), Number(v.lac), Number(v.cid)),
        },
        {
          id: 'cell-upload',
          label: 'Upload Cells Batch',
          endpoint: 'POST /api/v1/celltower/upload',
          description: 'Multiple cell records JSON array bhej kar background resolve karein.',
          fields: [
            {
              key: 'cells',
              label: 'Cells JSON Array',
              type: 'textarea',
              defaultValue: '[{"mcc":404,"mnc":10,"lac":1,"cid":1}]',
            },
          ],
          run: async (v) => {
            try {
              const cells = JSON.parse(v.cells || '[]')
              return lokoApi.cellUpload(Array.isArray(cells) ? cells : [cells])
            } catch {
              return {
                ok: false,
                status: 0,
                elapsedMs: 0,
                url: 'https://lokox.devh.in/api/v1/celltower/upload',
                error: 'Valid JSON array enter karein.',
              }
            }
          },
        },
        {
          id: 'map-style',
          label: 'Vector Map Style',
          endpoint: 'GET /api/v1/map/style.json',
          description: 'Loko ka drop-in MapLibre style JSON inspect karein.',
          fields: [],
          run: () => lokoApi.mapStyle(),
          link: () => 'https://lokox.devh.in/api/v1/map/style.json',
        },
        {
          id: 'map-tiles',
          label: 'Vector Tile URL',
          endpoint: 'GET /api/v1/map/tiles/{z}/{x}/{y}',
          description: 'Kisi specific zoom/x/y rail vector tile ka live link generate aur check karein.',
          fields: [
            { key: 'z', label: 'Zoom (z)', type: 'number', defaultValue: '5' },
            { key: 'x', label: 'X', type: 'number', defaultValue: '23' },
            { key: 'y', label: 'Y', type: 'number', defaultValue: '14' },
          ],
          run: async (v) => {
            const url = lokoApi.mapTileUrl(v.z || '5', v.x || '23', v.y || '14')
            return {
              ok: true,
              status: 200,
              elapsedMs: 0,
              url,
              data: { tileUrl: url, note: 'Binary MVT vector tile endpoint (MapLibre ready).' },
            }
          },
          link: (v) => lokoApi.mapTileUrl(v.z || '5', v.x || '23', v.y || '14'),
        },
      ],
    },
    {
      id: 'service',
      label: 'Service',
      short: 'Status',
      icon: Activity,
      tools: [
        {
          id: 'health',
          label: 'API Health',
          endpoint: 'GET /api/health',
          description: 'Loko API backend online status aur response latency check karein.',
          fields: [],
          run: () => lokoApi.health(),
        },
        {
          id: 'contact',
          label: 'Loko Contact',
          endpoint: 'POST /api/v1/contact',
          description: 'Loko team ko feedback ya non-commercial API key request bhejein.',
          fields: [
            { key: 'name', label: 'Your Name', placeholder: 'Rohan' },
            { key: 'email', label: 'Your Email', type: 'email', placeholder: 'you@example.com' },
            {
              key: 'message',
              label: 'Message',
              type: 'textarea',
              placeholder: 'Feedback or API key request...',
            },
          ],
          run: (v) => lokoApi.contact(v.name || '', v.email || '', v.message || ''),
        },
      ],
    },
  ]
}

function summaryPairs(data: unknown): [string, string][] {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return []
  const pairs: [string, string][] = []
  for (const [k, v] of Object.entries(data as Record<string, unknown>)) {
    if (v === null || v === undefined) continue
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      pairs.push([k.replace(/_/g, ' '), String(v)])
    } else if (Array.isArray(v)) {
      pairs.push([k.replace(/_/g, ' '), `${v.length} items`])
    }
    if (pairs.length >= 8) break
  }
  return pairs
}

export function LokoMenu() {
  const a = useApp()
  const [open, setOpen] = useState(false)
  const [activeCat, setActiveCat] = useState<CategoryId>('pnr')
  const [activeToolId, setActiveToolId] = useState('pnr-details')
  const [values, setValues] = useState<Record<string, Record<string, string>>>({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<LokoResult | null>(null)
  const [copied, setCopied] = useState(false)

  const defaultTrain = a.selected?.train.num ?? ''
  const defaultStation = a.station ?? ''
  const categories = makeCategories(defaultTrain, defaultStation)
  const cat = categories.find((c) => c.id === activeCat) ?? categories[0]
  const tool = cat.tools.find((t) => t.id === activeToolId) ?? cat.tools[0]

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const onOpenTools = (e: Event) => {
      const detail = (e as CustomEvent<CategoryId | { category?: CategoryId } | undefined>).detail
      const catId = (typeof detail === 'string' ? detail : detail?.category) ?? 'pnr'
      const target = categories.find((c) => c.id === catId) ?? categories[0]
      setActiveCat(target.id)
      setActiveToolId(target.tools[0].id)
      setResult(null)
      setOpen(true)
    }
    window.addEventListener('trainnow:open-tools', onOpenTools)
    window.addEventListener('mytrainlive:open-loko', onOpenTools)
    return () => {
      window.removeEventListener('trainnow:open-tools', onOpenTools)
      window.removeEventListener('mytrainlive:open-loko', onOpenTools)
    }
  }, [categories])

  function openCategory(id: CategoryId) {
    const target = categories.find((c) => c.id === id) ?? categories[0]
    setActiveCat(target.id)
    setActiveToolId(target.tools[0].id)
    setResult(null)
    setOpen(true)
  }

  function selectTool(id: string) {
    setActiveToolId(id)
    setResult(null)
  }

  function currentValues(t: ToolDef) {
    const saved = values[t.id] ?? {}
    const merged: Record<string, string> = {}
    for (const f of t.fields) merged[f.key] = saved[f.key] ?? f.defaultValue ?? ''
    return merged
  }

  async function submit() {
    setLoading(true)
    setResult(null)
    try {
      const vals = currentValues(tool)
      const res = await tool.run(vals)
      setResult(res)
      if (tool.id === 'pnr-details' && res.ok && vals.pnr?.trim()) {
        try {
          const pnr = vals.pnr.trim()
          const raw = localStorage.getItem('mytrainlive:pnr-cache')
          const list = raw ? (JSON.parse(raw) as Array<{ pnr: string; data: unknown; checkedAt: number }>) : []
          const next = [{ pnr, data: res.data, checkedAt: Date.now() }, ...list.filter((x) => x.pnr !== pnr)].slice(0, 10)
          localStorage.setItem('mytrainlive:pnr-cache', JSON.stringify(next))
        } catch {
          // ignore storage quota errors
        }
      }
    } finally {
      setLoading(false)
    }
  }

  async function copyJson() {
    if (!result) return
    try {
      await navigator.clipboard.writeText(JSON.stringify(result.data ?? result.error, null, 2))
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* ignore clipboard denied */
    }
  }

  const formVals = currentValues(tool)
  const pairs = result?.ok ? summaryPairs(result.data) : []

  return (
    <>

      {/* Tabbed modal / drawer for all 35 Loko API tools */}
      {open && (
        <div
          className="loko-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false)
          }}
        >
          <section className="loko-dialog" role="dialog" aria-modal="true" aria-label="MyTrainLive Live Tools">
            <header className="loko-head">
              <div className="loko-head-title">
                <h2>MyTrainLive Live Tools</h2>
                <span>35 Loko API features · lokox.devh.in</span>
              </div>
              <button
                type="button"
                className="icon subtle"
                aria-label="Close tools"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </header>

            <div className="loko-tabs" role="tablist">
              {categories
                .filter((c) => c.id === 'pnr' || c.id === 'stations')
                .map((c) => {
                  const Icon = c.icon
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      aria-selected={activeCat === c.id}
                      className={'loko-tab' + (activeCat === c.id ? ' active' : '')}
                      onClick={() => openCategory(c.id)}
                    >
                      <Icon size={14} />
                      <span>{c.label}</span>
                    </button>
                  )
                })}
            </div>

            <div className="loko-body">
              <div className="loko-tool-pills">
                {cat.tools
                  .filter((t) => t.id !== 'journey')
                  .map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={'loko-pill' + (tool.id === t.id ? ' active' : '')}
                      onClick={() => selectTool(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <form
                className="loko-form"
                onSubmit={(e) => {
                  e.preventDefault()
                  void submit()
                }}
              >
                <div className="loko-form-head">
                  <strong>{tool.label}</strong>
                </div>
                <p className="loko-desc">{tool.description}</p>

                {tool.fields.length > 0 && (
                  <div className="loko-grid">
                    {tool.fields.map((f) => (
                      <div className="loko-field" key={f.key}>
                        <label htmlFor={`loko-${tool.id}-${f.key}`}>{f.label}</label>
                        {f.type === 'select' ? (
                          <select
                            id={`loko-${tool.id}-${f.key}`}
                            value={formVals[f.key]}
                            onChange={(e) =>
                              setValues((prev) => ({
                                ...prev,
                                [tool.id]: { ...currentValues(tool), [f.key]: e.target.value },
                              }))
                            }
                          >
                            {f.options?.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        ) : f.type === 'textarea' ? (
                          <textarea
                            id={`loko-${tool.id}-${f.key}`}
                            value={formVals[f.key]}
                            placeholder={f.placeholder}
                            onChange={(e) =>
                              setValues((prev) => ({
                                ...prev,
                                [tool.id]: { ...currentValues(tool), [f.key]: e.target.value },
                              }))
                            }
                          />
                        ) : (
                          <input
                            id={`loko-${tool.id}-${f.key}`}
                            type={f.type ?? 'text'}
                            value={formVals[f.key]}
                            placeholder={f.placeholder}
                            onChange={(e) =>
                              setValues((prev) => ({
                                ...prev,
                                [tool.id]: { ...currentValues(tool), [f.key]: e.target.value },
                              }))
                            }
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="loko-actions">
                  <button type="submit" className="loko-submit" disabled={loading}>
                    {loading ? <Loader2 size={15} className="spin" /> : <Send size={14} />}
                    {loading ? 'Checking…' : tool.id === 'pnr-details' ? 'Check PNR Status' : 'Check Live Data'}
                  </button>
                  {tool.link && (
                    <a
                      className="loko-link-btn"
                      href={tool.link(formVals)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open URL <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </form>

              {result && (
                <div className="loko-result">
                  <div className="loko-result-head">
                    <span className={result.ok ? 'loko-status-ok' : 'loko-status-err'}>
                      {result.ok ? `OK · HTTP ${result.status}` : `Error · HTTP ${result.status || 'NET'}`}
                      {result.elapsedMs ? ` · ${result.elapsedMs} ms` : ''}
                    </span>
                    <button type="button" className="loko-copy-btn" onClick={() => void copyJson()}>
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copied' : 'Copy JSON'}
                    </button>
                  </div>

                  {!result.ok && result.error && <div className="loko-error-box">{result.error}</div>}

                  {pairs.length > 0 && (
                    <div className="loko-kv-grid">
                      {pairs.map(([k, v]) => (
                        <div className="loko-kv" key={k}>
                          <small>{k}</small>
                          <b>{v}</b>
                        </div>
                      ))}
                    </div>
                  )}

                  {result.data !== undefined && (
                    <pre className="loko-json">{JSON.stringify(result.data, null, 2)}</pre>
                  )}
                </div>
              )}

              <p className="loko-hint">
                Note: Live calls aapke phone/PC browser se seedhe <b>lokox.devh.in</b> par jaati hain
                (no API key, 4 req/sec limit). Cloud/VPN IPs ya bulk scraping block ho sakti hai. ·{' '}
                MyTrainLive by <b>ROHAN</b> · Twitter:{' '}
                <a
                  href="https://x.com/rohanjsinha"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--blue)', textDecoration: 'none', fontWeight: 600 }}
                >
                  @rohanjsinha
                </a>
              </p>
            </div>
          </section>
        </div>
      )}
    </>
  )
}
