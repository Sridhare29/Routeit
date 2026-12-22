export default function RouteList({ routes, recommendedId, selectedId, onSelect }) {
  return (
    <ul className="route-list">
      {routes.map((route) => (
        <li key={route.id}>
          <button
            type="button"
            className={`route-card ${route.id === selectedId ? 'selected' : ''}`}
            onClick={() => onSelect(route.id)}
          >
            <div className="route-card-header">
              <strong>{route.name}</strong>
              {route.id === recommendedId && <span className="badge recommended">Recommended</span>}
            </div>
            <div className="route-card-main">
              <span className="duration">{route.duration_minutes} min</span>
              <span>{route.distance_km} km</span>
              <span>{route.turns} turns</span>
            </div>
            <div className="route-card-meta">
              <span className={`badge traffic-${route.traffic}`}>{route.traffic} traffic</span>
              {route.traffic_delay_minutes > 0 && (
                <span>+{route.traffic_delay_minutes} min delay</span>
              )}
              <span>🕳 {route.potholes} potholes</span>
              {route.detour_km > 0 && <span>+{route.detour_km} km detour</span>}
              {route.tags.map((tag) => (
                <span key={tag} className="badge tag">
                  {tag}
                </span>
              ))}
            </div>
          </button>
        </li>
      ))}
    </ul>
  )
}
