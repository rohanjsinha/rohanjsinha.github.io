import { Bookmark, Compass, LayoutGrid, LocateFixed, Search, SlidersHorizontal } from 'lucide-react'
import { useApp } from './controller'
import './mobile-app.css'

export function MobileTopBar({ onFilter }: { onFilter: () => void }) {
  const a = useApp()
  const count = a.runs.length
  const countLabel =
    count >= 1000 ? `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(count)

  return (
    <header className="mapp-top" aria-label="TrainNow search bar">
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
          <img src="/radar.svg?v=2" width="28" height="28" alt="TrainNow" />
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
          <span>Search train, station, PNR…</span>
        </button>

        <span
          className="mapp-live-chip"
          title={`${count} trains currently shown`}
          onClick={() => {
            a.choose({ kind: 'explore' })
            a.setSnap('half')
          }}
        >
          <i className="mapp-live-dot" />
          {countLabel}
        </span>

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
