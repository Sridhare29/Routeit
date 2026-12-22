export default function PotholeReporter({ picking, status, onTogglePicking, onReportHere }) {
  return (
    <section className="pothole-reporter">
      <h2>Report a pothole</h2>
      <div className="row">
        <button type="button" onClick={onReportHere}>
          📍 At my location
        </button>
        <button type="button" className={picking ? 'active' : ''} onClick={onTogglePicking}>
          {picking ? 'Click the map…' : '🖱 Pick on map'}
        </button>
      </div>
      {status && <p className="hint">{status}</p>}
    </section>
  )
}
