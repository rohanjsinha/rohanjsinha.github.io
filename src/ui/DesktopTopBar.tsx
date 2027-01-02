import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Clock,
  Info,
  Layers,
  Map,
  Navigation,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Search,
  Share,
  SlidersHorizontal,
  Star,
  TicketCheck,
  TrainFront,
} from 'lucide-react'
import { name, numberFormat } from '../core/catalog'
import { search, stationMatches } from '../core/explore'
import { clock, instant, pad } from '../core/time'
import { useApp } from './controller'

export function DesktopTopBar({
  drawerOpen,
  onToggleDrawer,
}: {
  drawerOpen: boolean
  onToggleDrawer: () => void
}) {
  const a = useApp()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      e.preventDefault()
      a.find()
      if (!drawerOpen) onToggleDrawer()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [a, drawerOpen, onToggleDrawer])

  const activeTab = a.menu
    ? null
    : a.page.kind === 'near'
      ? 'near'
      : a.page.kind === 'saved'
        ? 'saved'
        : a.page.kind === 'delays'
          ? 'delays'
          : a.page.kind === 'pnr'
            ? 'pnr'
            : a.page.kind === 'passport'
              ? 'passport'
              : a.page.kind === 'view3d'
                ? 'view3d'
                : a.page.kind === 'explore'
                  ? 'explore'
                  : null

  function pickTab(tab: 'explore' | 'near' | 'saved' | 'pnr' | 'view3d') {
    a.choose({ kind: tab })
    if (tab !== 'explore' && tab !== 'view3d' && !drawerOpen) onToggleDrawer()
  }

  return (
    <>
      {/* 1. Deep Navy Left Vertical Navigation Rail (76px) */}
      <aside className="desk-rail" aria-label="MyTrainLive primary navigation">
        <button
          type="button"
          className="rail-brand"
          onClick={() => {
            a.home()
            if (drawerOpen) onToggleDrawer()
            window.dispatchEvent(new CustomEvent('mytrainlive:open-top-speed'))
          }}
          title="MyTrainLive — Show all India"
          aria-label="MyTrainLive home"
        >
          <img width="40" height="40" src="/mytrainlive-192.png?v=3" alt="MyTrainLive" style={{ borderRadius: 10 }} />
        </button>

        <nav className="rail-nav" aria-label="Primary">
          {(
            [
              ['explore', Map, 'Explore', 'blue'],
              ['near', Navigation, 'Nearby', 'teal'],
              ['saved', Star, 'Saved', 'amber'],
            ] as const
          ).map(([tab, Icon, label, tone]) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? 'is-active' : ''}
              aria-current={activeTab === tab ? 'page' : undefined}
              onClick={() => pickTab(tab)}
              title={label}
            >
              <span className="rail-iso-tile" data-tone={tone} aria-hidden="true">
                <Icon size={17} strokeWidth={2.1} />
              </span>
              <span>{label}</span>
            </button>
          ))}
          <button
            type="button"
            className={activeTab === 'pnr' ? 'is-active' : ''}
            aria-current={activeTab === 'pnr' ? 'page' : undefined}
            onClick={() => pickTab('pnr')}
            title="PNR Check"
          >
            <span className="rail-iso-tile" data-tone="indigo" aria-hidden="true">
              <TicketCheck size={17} strokeWidth={2.1} />
            </span>
            <span>PNR Check</span>
          </button>
          <button
            type="button"
            className={activeTab === 'delays' ? 'is-active' : ''}
            aria-current={activeTab === 'delays' ? 'page' : undefined}
            onClick={() => {
              a.showDelays()
              if (!drawerOpen) onToggleDrawer()
            }}
            title="Station delays"
          >
            <span className="rail-iso-tile" data-tone="rose" aria-hidden="true">
              <Clock size={17} strokeWidth={2.1} />
            </span>
            <span>Delays</span>
          </button>
        </nav>

        <div className="rail-spacer" />

        <div className="rail-utils">
          <button
            type="button"
            className={'rail-icon' + (a.filtered ? ' is-active' : '')}
            onClick={() => a.show('filters')}
            title="Filters"
            aria-label="Filters"
          >
            <SlidersHorizontal size={17} />
          </button>
          <button
            type="button"
            className="rail-icon"
            onClick={() => a.show('layers')}
            title="Map layers and theme"
            aria-label="Map layers and theme"
          >
            <Layers size={17} />
          </button>
          <button
            type="button"
            className="rail-icon"
            onClick={() => a.show('invite')}
            title="Share MyTrainLive"
            aria-label="Share MyTrainLive"
          >
            <Share size={16} />
          </button>
          <button
            type="button"
            className="rail-icon"
            onClick={() => a.show('about')}
            title="About MyTrainLive"
            aria-label="About MyTrainLive"
          >
            <Info size={17} />
          </button>
          <button
            type="button"
            className={'rail-icon' + (drawerOpen ? ' is-active' : '')}
            onClick={onToggleDrawer}
            title={drawerOpen ? 'Collapse side panel' : 'Open side panel'}
            aria-label={drawerOpen ? 'Collapse side panel' : 'Open side panel'}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />}
          </button>
        </div>
      </aside>

      {/* 2. Floating Top-Left Brand Logo */}
      <div className="desk-float-brand">
        <button
          type="button"
          className="float-brand-text"
          onClick={a.home}
          title="MyTrainLive home"
        >
          <img src="/brand/mytrainlive-logo.png?v=3" width="800" height="326" alt="MyTrainLive" className="float-brand-logo" />
        </button>
      </div>

      {/* 2a. Floating Top-Center Command Search Pill */}
      <DesktopCenterSearch
        a={a}
        drawerOpen={drawerOpen}
        onToggleDrawer={onToggleDrawer}
      />

      {/* 2b. 3D Digital LED Station Train Clock (top-right, live HH:MM:SS + IST date) */}
      <TrainClock3D />
    </>
  )
}

function DesktopCenterSearch({
  a,
  drawerOpen,
  onToggleDrawer,
}: {
  a: ReturnType<typeof useApp>
  drawerOpen: boolean
  onToggleDrawer: () => void
}) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const running = useMemo(() => new Set(a.all.map((r) => r.train.num)), [a.all])
  const trimmed = query.trim()
  const stationHits = useMemo(() => (trimmed ? stationMatches(trimmed, 4) : []), [trimmed])
  const trainHits = useMemo(() => (trimmed ? search(trimmed, running, 6) : []), [trimmed, running])
  const showDrop = focused && trimmed.length > 0 && (stationHits.length > 0 || trainHits.length > 0)

  function pickTrain(num: string) {
    const run = a.all.find((r) => r.train.num === num)
    const train = trainHits.find((t) => t.num === num)
    if (run) a.select(run.train, run.day)
    else if (train) a.select(train)
    setQuery('')
    setFocused(false)
    inputRef.current?.blur()
  }

  function pickStation(code: string) {
    a.choose({ kind: 'station', code })
    if (!drawerOpen) onToggleDrawer()
    setQuery('')
    setFocused(false)
    inputRef.current?.blur()
  }

  function handleEnter() {
    if (trainHits.length > 0) {
      pickTrain(trainHits[0].num)
    } else if (stationHits.length > 0) {
      pickStation(stationHits[0])
    } else {
      a.find()
      if (!drawerOpen) onToggleDrawer()
    }
  }

  return (
    <div className="desk-float-search" role="search">
      <div className="float-search-trigger">
        <Search size={15} />
        <input
          ref={inputRef}
          type="search"
          className="float-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 160)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleEnter()
            } else if (e.key === 'Escape') {
              setFocused(false)
              inputRef.current?.blur()
            }
          }}
          placeholder="Search train #, name or station…"
          aria-label="Search train number, name or station"
        />
        <kbd>/</kbd>
      </div>
      {a.complete && (
        <button
          type="button"
          className="float-live"
          onClick={() => a.show('counts')}
          title="Live train count & coverage"
        >
          <i className={a.clock.live ? 'pulse' : 'soft-dot'} />
          <span>{numberFormat(a.runs.length)}</span>
        </button>
      )}
      {showDrop && (
        <div className="float-search-dropdown" role="listbox" aria-label="Search suggestions">
          {trainHits.map((t) => (
            <button
              key={t.num}
              type="button"
              className="float-search-item"
              onMouseDown={(e) => {
                e.preventDefault()
                pickTrain(t.num)
              }}
            >
              <strong>{t.num}</strong>
              <span>{t.name}</span>
            </button>
          ))}
          {stationHits.map((code) => (
            <button
              key={code}
              type="button"
              className="float-search-item"
              onMouseDown={(e) => {
                e.preventDefault()
                pickStation(code)
              }}
            >
              <strong>{code}</strong>
              <span>{name(code)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function TrainClock3D() {
  const a = useApp()
  const [nowTs, setNowTs] = useState(() => instant(a.clock))

  useEffect(() => {
    setNowTs(instant(a.clock))
    const id = window.setInterval(() => setNowTs(instant(a.clock)), 1000)
    return () => window.clearInterval(id)
  }, [a.clock])

  const [hh = '--', mm = '--'] = clock(nowTs).split(':')
  const ss = pad(Math.floor(((nowTs % 60000) + 60000) % 60000 / 1000))
  const dateStr = new Date(nowTs).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const statusLabel = a.clock.live ? 'LIVE' : !a.clock.rate ? 'PAUSED' : 'PREVIEW'

  return (
    <button
      type="button"
      className={'train-clock-3d' + (!a.clock.live ? ' is-preview' : '')}
      onClick={() => a.show('clock')}
      title="Map time — click to pause, speed up or change IST time"
      aria-label={`Train clock ${hh}:${mm}:${ss} IST, ${dateStr} (${statusLabel})`}
    >
      <span className="train-clock-body">
        <span className="train-clock-head">
          <span className="train-clock-brand">
            <TrainFront size={12} />
            IST
          </span>
          <span className="train-clock-status">
            {a.clock.live ? (
              <i className="train-clock-dot" aria-hidden="true" />
            ) : !a.clock.rate ? (
              <Pause size={10} />
            ) : (
              <Play size={10} fill="currentColor" />
            )}
            {statusLabel}
          </span>
        </span>
        <span className="train-clock-screen" aria-hidden="true">
          <span className="train-clock-digits">{hh}</span>
          <span className="train-clock-colon">:</span>
          <span className="train-clock-digits">{mm}</span>
          <span className="train-clock-sec">{ss}</span>
        </span>
        <span className="train-clock-date" aria-hidden="true">
          {dateStr}
        </span>
      </span>
    </button>
  )
}
