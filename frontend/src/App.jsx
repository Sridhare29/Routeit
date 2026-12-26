import { Moon, Sun } from '@phosphor-icons/react'
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import './index.css'
import { reportPothole } from './api/routeApi'
import AskPanel from './components/AskPanel'
import AssistantDock from './components/AssistantDock'
import MessagePanel from './components/MessagePanel'
import PotholeReporter from './components/PotholeReporter'
import RouteForm from './components/RouteForm'
import RouteList from './components/RouteList'
import RouteMap from './components/RouteMap'
import { useAssistant } from './hooks/useAssistant'
import { useRouteAnalysis } from './hooks/useRouteAnalysis'
import { useSpeech } from './hooks/useSpeech'
import BrandMark from './landing/BrandMark'
import { usePageMeta } from './landing/usePageMeta'
import { useBodyBackground, useTheme } from './landing/useTheme'
import { HELP_TEXT, interpretCommand } from './utils/voiceCommands'

const APP_META = {
  title: 'Routeit app: compare live routes in Chennai',
  description: 'Compare live traffic, delays and reported potholes on every route, and ask by voice.',
}

const DEFAULT_ORIGIN = 'Kolathur, Chennai'
const DEFAULT_DESTINATION = 'OMR, Chennai'
const NO_ROUTE_YET = 'Find a route first. For example, say: find route from Anna Nagar to OMR.'

function findRoute(analysis, which) {
  const { routes, recommended_id: recommendedId } = analysis
  if (which === 'recommended') return routes.find((route) => route.id === recommendedId)
  if (['fastest', 'shortest', 'easiest'].includes(which)) {
    return routes.find((route) => route.tags.includes(which))
  }
  return routes[{ first: 0, second: 1, third: 2 }[which]]
}

export default function App() {
  usePageMeta(APP_META)
  const [theme, toggleTheme, chooseTheme] = useTheme()
  useBodyBackground(theme)
  const { analysis, loading, error, analyze, ask } = useRouteAnalysis()
  const { say: speak, stop, speaking, supported: speechSupported } = useSpeech()
  const [reply, setReply] = useState('')
  const [origin, setOrigin] = useState(DEFAULT_ORIGIN)
  const [destination, setDestination] = useState(DEFAULT_DESTINATION)
  const [selectedId, setSelectedId] = useState(null)
  const [answer, setAnswer] = useState('')
  const [picking, setPicking] = useState(false)
  const [potholeStatus, setPotholeStatus] = useState('')
  const activeId = selectedId ?? analysis?.recommended_id ?? null

  // Everything the assistant says is also shown as a caption.
  const say = useCallback(
    (text) => {
      setReply(text)
      speak(text)
    },
    [speak],
  )

  const handleSubmit = async (params) => {
    stop()
    setSelectedId(null)
    setAnswer('')
    const result = await analyze(params)
    if (result) say(result.voice)
    return result
  }

  const swapPlaces = () => {
    setOrigin(destination)
    setDestination(origin)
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

  const handleReport = async ({ lat, lng }, spoken = false) => {
    setPicking(false)
    let message
    try {
      const { created } = await reportPothole({ lat, lng })
      message = created ? 'Thanks. Pothole reported.' : 'That pothole was already reported.'
      setPotholeStatus(message)
      if (analysis) await analyze({ origin: analysis.origin, destination: analysis.destination })
    } catch (err) {
      message = err.message
      setPotholeStatus(message)
    }
    if (spoken) say(message)
  }

  const reportHere = (spoken = false) => {
    const fail = (message) => {
      setPotholeStatus(message)
      if (spoken) say(message)
    }
    if (!navigator.geolocation) {
      fail('Location is not available in this browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => handleReport({ lat: pos.coords.latitude, lng: pos.coords.longitude }, spoken),
      () => fail('Could not get your location. Try "Pick on map".'),
    )
  }

  const planRoute = async (next, failure) => {
    setOrigin(next.origin)
    setDestination(next.destination)
    setReply(`Finding the route from ${next.origin} to ${next.destination}…`)
    const result = await handleSubmit(next)
    if (!result) say(failure)
  }

  const handleVoiceCommand = async (text) => {
    const command = interpretCommand(text)
    switch (command.type) {
      case 'stop':
        stop()
        break
      case 'sleep':
        assistant.stop()
        say('Going quiet. Tap the orb to wake me.')
        break
      case 'help':
        say(HELP_TEXT)
        break
      case 'repeat':
        if (reply) say(reply)
        break
      case 'theme':
        chooseTheme(command.value)
        say(`Switched to ${command.value} mode.`)
        break
      case 'plan':
        await planRoute({ origin, destination }, "Sorry, I couldn't find that route.")
        break
      case 'swap':
        await planRoute(
          { origin: destination, destination: origin },
          "Sorry, I couldn't get the route for the swapped places.",
        )
        break
      case 'route':
        await planRoute(
          {
            origin: command.origin ?? origin,
            destination: command.destination ?? destination,
          },
          "Sorry, I couldn't find that route.",
        )
        break
      case 'summary':
        if (analysis) say(analysis.voice)
        else say(NO_ROUTE_YET)
        break
      case 'select': {
        if (!analysis) {
          say(NO_ROUTE_YET)
          break
        }
        const route = findRoute(analysis, command.which)
        if (!route) {
          say("I couldn't find that route.")
          break
        }
        setSelectedId(route.id)
        const delay = route.traffic_delay_minutes ? `, with ${route.traffic_delay_minutes} minutes of delay` : ''
        say(`Showing ${route.name}: ${route.duration_minutes} minutes, ${route.traffic} traffic${delay}.`)
        break
      }
      case 'report':
        setReply('Getting your location to report the pothole…')
        reportHere(true)
        break
      case 'ask':
        if (analysis) {
          setReply('Checking live traffic…')
          await handleAsk(command.question)
        } else say(NO_ROUTE_YET)
        break
      default:
        break
    }
  }

  const assistant = useAssistant({ onCommand: handleVoiceCommand, onWake: () => say('Yes?') })

  return (
    <div className="lp routeit-app" data-theme={theme}>
      <aside className="sidebar">
        <header className="app-header">
          <Link to="/" className="nav-brand title-2" title="Back to the Routeit home page">
            <BrandMark size={28} />
            Routeit
          </Link>
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>
        <p className="subtitle">Live traffic, duration and best route. Just say it.</p>
        {error && <p className="error" role="alert">{error}</p>}
        {!analysis && !loading && !error && (
          <section className="panel empty-state">
            <h2>Ask Root for a route</h2>
            <p className="hint">
              Say “Hey Root, find route from Anna Nagar to OMR”. Then ask which route has more
              traffic or potholes, or say “swap locations”.
            </p>
          </section>
        )}
        {loading && !analysis && (
          <div className="result-skeleton" role="status" aria-label="Analyzing routes">
            <span className="skeleton skeleton-card" />
            <span className="skeleton skeleton-line" />
            <span className="skeleton skeleton-card" />
          </div>
        )}
        {analysis && (
          <>
            <MessagePanel
              message={analysis.message}
              speaking={speaking}
              speechSupported={speechSupported}
              onSpeak={() => say(analysis.voice)}
              onStop={stop}
            />
            {answer && <p className="answer">{answer}</p>}
            <RouteList
              routes={analysis.routes}
              recommendedId={analysis.recommended_id}
              selectedId={activeId}
              onSelect={setSelectedId}
            />
          </>
        )}
        <details className="type-panel" open={!assistant.supported}>
          <summary>Type or tap instead</summary>
          <div className="type-panel-body">
            <RouteForm
              origin={origin}
              destination={destination}
              onOriginChange={setOrigin}
              onDestinationChange={setDestination}
              onSwap={swapPlaces}
              loading={loading}
              onSubmit={handleSubmit}
            />
            {analysis && <AskPanel loading={loading} onAsk={handleAsk} />}
            <PotholeReporter
              picking={picking}
              status={potholeStatus}
              onTogglePicking={() => setPicking((p) => !p)}
              onReportHere={() => reportHere(false)}
            />
          </div>
        </details>
      </aside>
      <main className="map-area">
        <RouteMap
          routes={analysis?.routes ?? []}
          selectedId={activeId}
          theme={theme}
          picking={picking}
          onPick={handleReport}
        />
      </main>
      <AssistantDock assistant={assistant} speaking={speaking} reply={reply} />
    </div>
  )
}
