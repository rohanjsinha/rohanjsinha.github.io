import {
  Activity,
  Bookmark,
  Clock3,
  Compass,
  Download,
  Info,
  Layers,
  LocateFixed,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Search,
  Share,
  SlidersHorizontal,
  Tickets,
} from 'lucide-react'
import { numberFormat } from '../core/catalog'
import { clock } from '../core/time'
import { useApp } from './controller'

export function DesktopTopBar({
  drawerOpen,
  onToggleDrawer,
}: {
  drawerOpen: boolean
  onToggleDrawer: () => void
}) {
  const a = useApp()
  const activeTab =
    a.page.kind === 'near'
      ? 'near'
      : a.page.kind === 'saved'
        ? 'saved'
        : a.page.kind === 'delays'
          ? 'delays'
          : a.page.kind === 'passport'
            ? 'passport'
            : 'explore'

  function pickTab(tab: 'explore' | 'near' | 'saved') {
    a.choose({ kind: tab })
    if (tab !== 'explore' && !drawerOpen) onToggleDrawer()
  }

  return (
    <>
      {/* 1. Deep Navy Left Vertical Navigation Rail (76px) */}
      <aside className="desk-rail" aria-label="TrainNow primary navigation">
        <button
          type="button"
          className="rail-brand"
          onClick={a.home}
          title="TrainNow — Show all India"
          aria-label="TrainNow home"
        >
          <img width="32" height="32" src="/radar.svg?v=1a" alt="" style={{ borderRadius: 9 }} />
        </button>

        <nav className="rail-nav" aria-label="Primary">
          {(
            [
              ['explore', Compass, 'Map'],
              ['near', LocateFixed, 'Nearby'],
              ['saved', Bookmark, 'Saved'],
            ] as const
          ).map(([tab, Icon, label]) => (
            <button
              key={tab}
              type="button"
              className={activeTab === tab ? 'is-active' : ''}
              aria-pressed={activeTab === tab}
              onClick={() => pickTab(tab)}
              title={label}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
          <button
            type="button"
            className={activeTab === 'delays' ? 'is-active' : ''}
            aria-pressed={activeTab === 'delays'}
            onClick={() => {
              a.showDelays()
              if (!drawerOpen) onToggleDrawer()
            }}
            title="Station delays"
          >
            <Activity size={18} />
            <span>Delays</span>
          </button>
          <button
            type="button"
            className={activeTab === 'passport' ? 'is-active' : ''}
            aria-pressed={activeTab === 'passport'}
            onClick={() => {
              a.openPassport()
              if (!drawerOpen) onToggleDrawer()
            }}
            title="Rail Passport"
          >
            <Tickets size={18} />
            <span>Passport</span>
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
            title="Share TrainNow"
            aria-label="Share TrainNow"
          >
            <Share size={16} />
          </button>
          <a
            href="/downloads/TrainNow.apk"
            download="TrainNow.apk"
            className="rail-icon"
            title="Download Android App (APK)"
            aria-label="Download Android App"
            style={{ textDecoration: 'none' }}
          >
            <Download size={17} />
          </a>
          <button
            type="button"
            className="rail-icon"
            onClick={() => a.show('about')}
            title="About TrainNow"
            aria-label="About TrainNow"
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

      {/* 2. Floating Top-Left Command Search Pill (visible over open map when side sheet is closed) */}
      <div className="desk-float-search" role="search">
        <button
          type="button"
          className="float-brand-text"
          onClick={a.home}
          title="TrainNow home"
        >
          Train<b>Now</b>
        </button>
        <span className="float-sep" aria-hidden="true" />
        <button
          type="button"
          className="float-search-trigger"
          onClick={() => {
            a.find()
            if (!drawerOpen) onToggleDrawer()
          }}
          aria-label="Search train number, name or station"
        >
          <Search size={15} />
          <span>Search train #, name or station…</span>
          <kbd>/</kbd>
        </button>
        {a.complete && (
          <button
            type="button"
            className="float-live"
            onClick={() => a.show('counts')}
            title="Live train count & coverage"
          >
            <i className={a.clock.live ? 'pulse' : 'soft-dot'} />
            <b>{numberFormat(a.runs.length)}</b>
          </button>
        )}
        <button
          type="button"
          className={'float-clock' + (!a.clock.live ? ' is-preview' : '')}
          onClick={() => a.show('clock')}
          title="Map time"
          aria-label="Map time"
        >
          {a.clock.live ? (
            <Clock3 size={13} />
          ) : !a.clock.rate ? (
            <Pause size={12} />
          ) : (
            <Play size={12} fill="currentColor" />
          )}
          <b>{clock(a.now)}</b>
        </button>
      </div>
    </>
  )
}
