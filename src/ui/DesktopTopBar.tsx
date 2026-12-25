import {
  Activity,
  Bookmark,
  Clock3,
  Compass,
  Info,
  Layers,
  LocateFixed,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  Search,
  Share,
  SlidersHorizontal,
  Tickets,
} from 'lucide-react'
import { numberFormat } from '../core/catalog'
import { clock } from '../core/time'
import { Wordmark } from '../Wordmark'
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
    if (!drawerOpen) onToggleDrawer()
  }

  return (
    <header className="desk-topbar" aria-label="TrainNow command bar">
      <button
        type="button"
        className="desk-brand"
        onClick={a.home}
        title="Show all India"
        aria-label="TrainNow home"
      >
        <img width="30" height="27" src="/radar.svg" alt="" />
        <Wordmark />
      </button>

      <div className="desk-spacer" />

      <div className="desk-right-cluster">
        <nav className="desk-nav" aria-label="Primary">
          {(
            [
              ['explore', Compass, 'Explore'],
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
            >
              <Icon size={14} />
              {label}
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
          >
            <Activity size={14} />
            Delays
          </button>
          <button
            type="button"
            className={activeTab === 'passport' ? 'is-active' : ''}
            aria-pressed={activeTab === 'passport'}
            onClick={() => {
              a.openPassport()
              if (!drawerOpen) onToggleDrawer()
            }}
          >
            <Tickets size={14} />
            Passport
          </button>
        </nav>

        <div className="desk-tools">
          <button
            type="button"
            className="desk-icon"
            onClick={() => {
              a.find()
              if (!drawerOpen) onToggleDrawer()
            }}
            title="Search trains or stations (/)"
            aria-label="Search trains or stations"
          >
            <Search size={15} />
          </button>
          {a.complete && (
            <button
              type="button"
              className="desk-live-pill"
              onClick={() => a.show('counts')}
              title="Live train count & coverage"
            >
              <i className={a.clock.live ? 'pulse' : 'soft-dot'} />
              <b>{numberFormat(a.runs.length)}</b>
              <span>{a.clock.live ? 'live' : 'trains'}</span>
            </button>
          )}
          <button
            type="button"
            className={'desk-chip' + (!a.clock.live ? ' is-preview' : '')}
            onClick={() => a.show('clock')}
            title="Map time"
            aria-label="Map time"
          >
            {a.clock.live ? (
              <Clock3 size={14} />
            ) : !a.clock.rate ? (
              <Pause size={13} />
            ) : (
              <Play size={13} fill="currentColor" />
            )}
            <b>{clock(a.now)}</b>
            <span>IST</span>
          </button>
          <button
            type="button"
            className={'desk-icon' + (a.filtered ? ' is-active' : '')}
            onClick={() => a.show('filters')}
            title="Filters"
            aria-label="Filters"
          >
            <SlidersHorizontal size={16} />
          </button>
          <button
            type="button"
            className="desk-icon"
            onClick={() => a.show('layers')}
            title="Map layers and theme"
            aria-label="Map layers and theme"
          >
            <Layers size={16} />
          </button>
          <button
            type="button"
            className="desk-icon"
            onClick={() => a.show('invite')}
            title="Share TrainNow"
            aria-label="Share TrainNow"
          >
            <Share size={15} />
          </button>
          <button
            type="button"
            className="desk-icon"
            onClick={() => a.show('about')}
            title="About TrainNow"
            aria-label="About TrainNow"
          >
            <Info size={16} />
          </button>
          <button
            type="button"
            className={'desk-drawer-toggle' + (drawerOpen ? ' is-open' : '')}
            onClick={onToggleDrawer}
            title={drawerOpen ? 'Collapse panel (Full Map)' : 'Open live panel'}
            aria-label={drawerOpen ? 'Collapse panel' : 'Open live panel'}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
          </button>
        </div>
      </div>
    </header>
  )
}
