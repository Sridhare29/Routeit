import { useState } from 'react'

export default function RouteForm({ initialOrigin, initialDestination, loading, onSubmit }) {
  const [origin, setOrigin] = useState(initialOrigin)
  const [destination, setDestination] = useState(initialDestination)

  const swap = () => {
    setOrigin(destination)
    setDestination(origin)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({ origin: origin.trim(), destination: destination.trim() })
  }

  return (
    <form className="route-form" onSubmit={handleSubmit}>
      <label>
        From
        <input value={origin} onChange={(e) => setOrigin(e.target.value)} required minLength={2} />
      </label>
      <button type="button" className="swap" onClick={swap} aria-label="Swap places">
        ⇅
      </button>
      <label>
        To
        <input
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          required
          minLength={2}
        />
      </label>
      <button type="submit" className="primary" disabled={loading}>
        {loading ? 'Analyzing…' : 'Find best route'}
      </button>
    </form>
  )
}
