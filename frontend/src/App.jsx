import { useCallback, useState } from 'react'
import { reportPothole } from './api/routeApi'
import AskPanel from './components/AskPanel'
import MessagePanel from './components/MessagePanel'
import PotholeReporter from './components/PotholeReporter'
import RouteForm from './components/RouteForm'
import RouteList from './components/RouteList'
import RouteMap from './components/RouteMap'
import { useRouteAnalysis } from './hooks/useRouteAnalysis'
import { useSpeech } from './hooks/useSpeech'
import { useVoiceInput } from './hooks/useVoiceInput'

const DEFAULT_ORIGIN = 'Kolathur, Chennai'
const DEFAULT_DESTINATION = 'OMR, Chennai'

export default function App() {
  const { analysis, loading, error, analyze, ask } = useRouteAnalysis()
  const { say, stop, speaking, supported } = useSpeech()
  const [selectedId, setSelectedId] = useState(null)
  const [answer, setAnswer] = useState('')
  const [picking, setPicking] = useState(false)
  const [potholeStatus, setPotholeStatus] = useState('')
  const activeId = selectedId ?? analysis?.recommended_id ?? null

  const handleSubmit = async (params) => {
    stop()
    setSelectedId(null)
    setAnswer('')
    const result = await analyze(params)
    if (result) say(result.voice)
  }

  const handleAsk = useCallback(
    async (question) => {
      if (!analysis) return
      stop()
      const result = await ask({ origin: analysis.origin, destination: analysis.destination, question })
      if (result) {
        setAnswer(result.answer)
        say(result.answer)
      }
    },
    [analysis, ask, say, stop],
  )

  const voice = useVoiceInput({ onResult: handleAsk })

  const handleReport = async ({ lat, lng }) => {
    setPicking(false)
    try {
      const { created } = await reportPothole({ lat, lng })
      setPotholeStatus(created ? 'Thanks! Pothole reported.' : 'That pothole was already reported.')
      if (analysis) await analyze({ origin: analysis.origin, destination: analysis.destination })
    } catch (err) {
      setPotholeStatus(err.message)
    }
  }

  const reportHere = () => {
    if (!navigator.geolocation) {
      setPotholeStatus('Location is not available in this browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => handleReport({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setPotholeStatus('Could not get your location. Try "Pick on map".'),
    )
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
            <AskPanel disabled={!analysis} loading={loading} voice={voice} onAsk={handleAsk} />
            {answer && <p className="answer">{answer}</p>}
            <RouteList
              routes={analysis.routes}
              recommendedId={analysis.recommended_id}
              selectedId={activeId}
              onSelect={setSelectedId}
            />
          </>
        )}
        <PotholeReporter
          picking={picking}
          status={potholeStatus}
          onTogglePicking={() => setPicking((p) => !p)}
          onReportHere={reportHere}
        />
      </aside>
      <main className="map-area">
        <RouteMap
          routes={analysis?.routes ?? []}
          selectedId={activeId}
          picking={picking}
          onPick={handleReport}
        />
      </main>
    </div>
  )
}
