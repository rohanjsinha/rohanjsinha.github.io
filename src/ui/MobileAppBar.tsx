import {
  Activity,
  Bookmark,
  Clock,
  Compass,
  Download,
  Info,
  Layers,
  LayoutGrid,
  LocateFixed,
  MapPin,
  Route,
  Search,
  SlidersHorizontal,
  Ticket,
} from 'lucide-react'
import { name, point } from '../core/catalog'
import { clock } from '../core/time'
import { useApp } from './controller'
import { MobileAppStrip } from './AppDownloadPrompt'
import './mobile-app.css'

export function MobileTopBar({ onFilter }: { onFilter: () => void }) {
  const a = useApp()
  const count = a.runs.length
  const countLabel =
    count >= 1000 ? `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(count)

  const openTool = (cat: string) =>
    window.dispatchEvent(new CustomEvent('trainnow:open-tools', { detail: cat }))

  const activeStation = a.page.kind === 'near' ? a.page.label : ''

  return (
    <header className="mapp-top" aria-label="TrainNow search and quick actions">
      <MobileAppStrip />
      <div className="mapp-search-pill">
        <button
          type="button"
          className="mapp-brand-btn"
          aria-label="TrainNow home"
          onClick={() => {
            a.home()
            a.setSnap('mini')
          }}
        >
          <img src="/radar.svg?v=1a" width="28" height="28" alt="TrainNow" />
        </button>

        <button
          type="button"
          className="mapp-search-trigger"
          onClick={() => {
            a.choose({ kind: 'search', query: '' })
            a.setSnap('full')
          }}
        >
          <Search size={17} className="mapp-search-ico" />
          <span>Search train or station</span>
        </button>

        <button
          type="button"
          className="mapp-live-chip"
          title={`${count} trains currently shown`}
          onClick={() => {
            a.choose({ kind: 'explore' })
            a.setSnap('half')
          }}
        >
          <i className="mapp-live-dot" />
          {countLabel}
        </button>

        <button
          type="button"
          className={'mapp-filter-btn' + (a.filtered ? ' is-active' : '')}
          aria-label="Filter trains"
          onClick={onFilter}
        >
          <SlidersHorizontal size={18} />
          {a.filtered && <span className="mapp-filter-dot" />}
        </button>
      </div>

      {/* Google Maps-style floating quick-action chips (keeps Layers/Time/PNR/Stations 1-tap on mobile) */}
      <div className="mapp-chip-row" role="toolbar" aria-label="Quick map actions">
        <button type="button" className="mapp-chip mapp-chip-accent" onClick={() => openTool('pnr')}>
          <Ticket size={14} />
          PNR
        </button>

        <button type="button" className="mapp-chip" onClick={() => a.show('layers')}>
          <Layers size={14} />
          Layers
        </button>

        <button type="button" className="mapp-chip" onClick={() => a.show('clock')}>
          <Clock size={14} />
          {clock(a.now)}
        </button>

        <button
          type="button"
          className="mapp-chip"
          onClick={() => a.navigate({ kind: 'between' }, { snap: 'full' })}
        >
          <Route size={14} />
          Routes
        </button>

        <button
          type="button"
          className={'mapp-chip' + (activeStation === name('PNBE') ? ' is-active' : '')}
          onClick={() => {
            a.pin(point('PNBE'), name('PNBE'))
            a.setSnap('half')
          }}
        >
          <MapPin size={14} />
          PNBE
        </button>

        <button
          type="button"
          className={'mapp-chip' + (activeStation === name('ARA') ? ' is-active' : '')}
          onClick={() => {
            a.pin(point('ARA'), name('ARA'))
            a.setSnap('half')
          }}
        >
          <MapPin size={14} />
          ARA
        </button>

        <button type="button" className="mapp-chip" onClick={() => openTool('service')}>
          <Activity size={14} />
          Status
        </button>

        <a
          href="/downloads/TrainNow.apk"
          download="TrainNow.apk"
          className="mapp-chip"
          aria-label="Download Android APK"
          style={{ textDecoration: 'none' }}
        >
          <Download size={14} />
          APK
        </a>

        <button type="button" className="mapp-chip" onClick={() => a.show('about')}>
          <Info size={14} />
          About
        </button>
      </div>
    </header>
  )
}

export function MobileBottomNav() {
  const a = useApp()
  const kind = a.page.kind

  const isMap =
    kind === 'explore' || kind === 'train' || kind === 'station' || kind === 'india' || kind === 'delays'
  const isNearby = kind === 'near'
  const isSearch = kind === 'search' || kind === 'between'
  const isSaved = kind === 'saved'

  function openTools() {
    window.dispatchEvent(new CustomEvent('trainnow:open-tools', { detail: 'pnr' }))
  }

  return (
    <nav className="mapp-bottom-nav" aria-label="App navigation">
      <button
        type="button"
        className={'mapp-tab' + (isMap ? ' is-active' : '')}
        aria-current={isMap ? 'page' : undefined}
        onClick={() => {
          a.choose({ kind: 'explore' })
          a.setSnap(isMap && a.snap === 'mini' ? 'half' : 'mini')
        }}
      >
        <span className="mapp-tab-pill">
          <Compass size={20} strokeWidth={isMap ? 2.4 : 1.9} />
        </span>
        <span>Map</span>
      </button>

      <button
        type="button"
        className={'mapp-tab' + (isNearby ? ' is-active' : '')}
        aria-current={isNearby ? 'page' : undefined}
        onClick={() => {
          a.choose({ kind: 'near' })
          a.setSnap('half')
        }}
      >
        <span className="mapp-tab-pill">
          <LocateFixed size={20} strokeWidth={isNearby ? 2.4 : 1.9} />
        </span>
        <span>Nearby</span>
      </button>

      <button
        type="button"
        className={'mapp-tab' + (isSearch ? ' is-active' : '')}
        aria-current={isSearch ? 'page' : undefined}
        onClick={() => {
          a.choose({ kind: 'search', query: '' })
          a.setSnap('full')
        }}
      >
        <span className="mapp-tab-pill">
          <Search size={20} strokeWidth={isSearch ? 2.4 : 1.9} />
        </span>
        <span>Search</span>
      </button>

      <button
        type="button"
        className="mapp-tab"
        onClick={openTools}
      >
        <span className="mapp-tab-pill">
          <LayoutGrid size={20} strokeWidth={1.9} />
        </span>
        <span>Tools</span>
      </button>

      <button
        type="button"
        className={'mapp-tab' + (isSaved ? ' is-active' : '')}
        aria-current={isSaved ? 'page' : undefined}
        onClick={() => {
          a.choose({ kind: 'saved' })
          a.setSnap('half')
        }}
      >
        <span className="mapp-tab-pill">
          <Bookmark size={20} strokeWidth={isSaved ? 2.4 : 1.9} />
        </span>
        <span>Saved</span>
      </button>
    </nav>
  )
}
