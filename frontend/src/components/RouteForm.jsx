import { ArrowsDownUp } from '@phosphor-icons/react'

export default function RouteForm({
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  onSwap,
  loading,
  onSubmit,
}) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({ origin: origin.trim(), destination: destination.trim() })
  }

  return (
    <form className="route-form" onSubmit={handleSubmit}>
      <label>
        From
        <input
          value={origin}
          onChange={(e) => onOriginChange(e.target.value)}
          required
          minLength={2}
        />
      </label>
      <button type="button" className="icon-button swap" onClick={onSwap} aria-label="Swap places">
        <ArrowsDownUp size={20} />
      </button>
      <label>
        To
        <input
          value={destination}
          onChange={(e) => onDestinationChange(e.target.value)}
          required
          minLength={2}
        />
      </label>
      <button type="submit" className="btn btn-primary button-md" disabled={loading}>
        {loading ? 'Analyzing…' : 'Find best route'}
      </button>
    </form>
  )
}
