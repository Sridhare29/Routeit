import { useState } from 'react'
import MessagePanel from './components/MessagePanel'
import RouteForm from './components/RouteForm'
import RouteList from './components/RouteList'
import RouteMap from './components/RouteMap'
import { useRouteAnalysis } from './hooks/useRouteAnalysis'
import { useSpeech } from './hooks/useSpeech'

const DEFAULT_ORIGIN = 'Kolathur, Chennai'
const DEFAULT_DESTINATION = 'OMR, Chennai'

export default function App() {
  const { analysis, loading, error, analyze } = useRouteAnalysis()
  const { say, stop, speaking, supported } = useSpeech()
  const [selectedId, setSelectedId] = useState(null)
  const activeId = selectedId ?? analysis?.recommended_id ?? null

  const handleSubmit = async (params) => {
    stop()
    setSelectedId(null)
    const result = await analyze(params)
    if (result) say(result.voice)
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h1>Routeit</h1>
        <p className="subtitle">Live traffic, duration &amp; best route</p>
        <RouteForm
          initialOrigin={DEFAULT_ORIGIN}
          initialDestination={DEFAULT_DESTINATION}
          loading={loading}
          onSubmit={handleSubmit}
        />
        {error && <p className="error" role="alert">{error}</p>}
        {analysis && (
          <>
            <MessagePanel
              message={analysis.message}
              speaking={speaking}
              speechSupported={supported}
              onSpeak={() => say(analysis.voice)}
              onStop={stop}
            />
            <RouteList
              routes={analysis.routes}
              recommendedId={analysis.recommended_id}
              selectedId={activeId}
              onSelect={setSelectedId}
            />
          </>
        )}
      </aside>
      <main className="map-area">
        <RouteMap routes={analysis?.routes ?? []} selectedId={activeId} />
      </main>
    </div>
  )
}
