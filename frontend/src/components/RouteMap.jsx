import { useEffect, useMemo } from 'react'
import { APIProvider, Map, useMap } from '@vis.gl/react-google-maps'
import { decodePolyline } from '../utils/polyline'
import { trafficSegments } from '../utils/traffic'

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
const CHENNAI = { lat: 13.0, lng: 80.23 }

function RoutePolylines({ routes, selectedId }) {
  const map = useMap()
  const paths = useMemo(
    () => routes.map((route) => ({
      id: route.id,
      path: decodePolyline(route.encoded_polyline),
      intervals: route.traffic_intervals,
    })),
    [routes],
  )

  useEffect(() => {
    if (!map || paths.length === 0) return undefined

    const bounds = new google.maps.LatLngBounds()
    const lines = paths.flatMap(({ id, path, intervals }) => {
      path.forEach((point) => bounds.extend(point))
      const selected = id === selectedId
      const base = new google.maps.Polyline({
        map,
        path,
        strokeColor: selected ? '#1a73e8' : '#9aa0a6',
        strokeWeight: selected ? 7 : 5,
        strokeOpacity: selected ? 0.95 : 0.7,
        zIndex: selected ? 2 : 1,
      })
      const traffic = selected
        ? trafficSegments(path, intervals).map((segment) => new google.maps.Polyline({
          map,
          path: segment.path,
          strokeColor: segment.color,
          strokeWeight: 7,
          strokeOpacity: 0.95,
          zIndex: 3,
        }))
        : []
      return [base, ...traffic]
    })
    map.fitBounds(bounds, 48)

    return () => lines.forEach((line) => line.setMap(null))
  }, [map, paths, selectedId])

  return null
}

export default function RouteMap({ routes, selectedId, theme = 'light', picking, onPick }) {
  const selected = routes.find((route) => route.id === selectedId)

  if (!API_KEY) {
    return (
      <div className="map-placeholder">
        Set <code>VITE_GOOGLE_MAPS_API_KEY</code> in <code>frontend/.env</code> to show the map.
      </div>
    )
  }

  return (
    <APIProvider apiKey={API_KEY}>
      <Map
        className="map"
        defaultCenter={CHENNAI}
        defaultZoom={11}
        mapId="DEMO_MAP_ID"
        colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
        gestureHandling="greedy"
        disableDefaultUI
        zoomControl
        draggableCursor={picking ? 'crosshair' : undefined}
        onClick={(event) => picking && event.detail.latLng && onPick(event.detail.latLng)}
      />
      <RoutePolylines routes={routes} selectedId={selectedId} />
      {selected && (
        <div className="map-legend" aria-label="Selected route traffic">
          <strong>{selected.name}</strong>
          <div>{selected.duration_minutes} min · {selected.traffic_delay_minutes} min traffic delay</div>
          <div><span className="traffic-key route-key" /> Normal / traffic unavailable</div>
          <div><span className="traffic-key slow-key" /> Slow traffic</div>
          <div><span className="traffic-key jam-key" /> Traffic jam</div>
        </div>
      )}
    </APIProvider>
  )
}
