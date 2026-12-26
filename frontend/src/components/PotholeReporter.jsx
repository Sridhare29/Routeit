import { CursorClick, MapPin } from '@phosphor-icons/react'

export default function PotholeReporter({ picking, status, onTogglePicking, onReportHere }) {
  return (
    <section className="panel pothole-reporter">
      <h2>Report a pothole</h2>
      <div className="row">
        <button type="button" className="btn btn-secondary button-sm" onClick={onReportHere}>
          <MapPin size={16} />
          At my location
        </button>
        <button
          type="button"
          className={`btn btn-secondary button-sm ${picking ? 'active' : ''}`}
          aria-pressed={picking}
          onClick={onTogglePicking}
        >
          <CursorClick size={16} />
          {picking ? 'Click the map' : 'Pick on map'}
        </button>
      </div>
      {status && <p className="hint" role="status">{status}</p>}
    </section>
  )
}
