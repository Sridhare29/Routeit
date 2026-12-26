import { useCallback, useEffect, useRef, useState } from 'react'
import { Recognition } from '../utils/recognition'
import { isSpeakingNow } from '../utils/speech'
import { extractWakeCommand, isHandsFreeCommand } from '../utils/voiceCommands'

const COMMAND_WINDOW_MS = 10000
const RESTART_DELAY_MS = 300
const TRANSCRIPT_LINGER_MS = 6000
const HEARING_LINGER_MS = 1500
const MIC_START_TIMEOUT_MS = 5000
const PREFERENCE_KEY = 'routeit-voice'
// While Root is speaking its own voice reaches the microphone, so only these can interrupt it.
const INTERRUPTS = /^(stop|quiet|silence|cancel|shut up|go to sleep|stop listening)\b/i

function savedPreference() {
  try {
    return localStorage.getItem(PREFERENCE_KEY) === 'on'
  } catch {
    return false
  }
}

function savePreference(on) {
  try {
    localStorage.setItem(PREFERENCE_KEY, on ? 'on' : 'off')
  } catch {
    // The preference only affects whether voice restarts on the next visit.
  }
}

// Listens continuously and shows everything it hears. Interim results update the live transcript
// while you speak. Commands need the wake word "Hey Root": it may be followed by the command in
// the same sentence, or the command can come in the next sentence if only the wake word was heard.
export function useAssistant({ onCommand, onWake, lang = 'en-IN' }) {
  const supported = Boolean(Recognition)
  const [active, setActive] = useState(() => supported && savedPreference())
  const [micReady, setMicReady] = useState(false)
  const [hearing, setHearing] = useState(false)
  const [awake, setAwake] = useState(false)
  const [busy, setBusy] = useState(false)
  const [transcript, setTranscript] = useState({ text: '', final: true, missed: false })
  const [error, setError] = useState('')
  const awakeUntilRef = useRef(0)
  const sleepTimerRef = useRef(null)
  const lingerTimerRef = useRef(null)
  const hearingTimerRef = useRef(null)
  const callbacksRef = useRef({ onCommand, onWake })

  useEffect(() => {
    callbacksRef.current = { onCommand, onWake }
  }, [onCommand, onWake])

  const sleep = useCallback(() => {
    clearTimeout(sleepTimerRef.current)
    awakeUntilRef.current = 0
    setAwake(false)
  }, [])

  const wake = useCallback(() => {
    awakeUntilRef.current = Date.now() + COMMAND_WINDOW_MS
    setAwake(true)
    clearTimeout(sleepTimerRef.current)
    sleepTimerRef.current = setTimeout(sleep, COMMAND_WINDOW_MS)
  }, [sleep])

  const markHearing = useCallback(() => {
    setHearing(true)
    clearTimeout(hearingTimerRef.current)
    hearingTimerRef.current = setTimeout(() => setHearing(false), HEARING_LINGER_MS)
  }, [])

  const showTranscript = useCallback((text, final, missed) => {
    setTranscript({ text, final, missed })
    clearTimeout(lingerTimerRef.current)
    if (final) {
      lingerTimerRef.current = setTimeout(
        () => setTranscript({ text: '', final: true, missed: false }),
        TRANSCRIPT_LINGER_MS,
      )
    }
  }, [])

  const handleSpeech = useCallback(
    (text, final) => {
      const wakeCommand = extractWakeCommand(text)
      if (isSpeakingNow() && !(wakeCommand && INTERRUPTS.test(wakeCommand))) return
      markHearing()

      // Show everything that was heard, so it is clear when the wake word was missed.
      if (wakeCommand === null && Date.now() >= awakeUntilRef.current) {
        if (final && isHandsFreeCommand(text)) {
          showTranscript(text.trim(), true, false)
          setBusy(true)
          Promise.resolve(callbacksRef.current.onCommand(text)).finally(() => setBusy(false))
          return
        }
        showTranscript(text.trim(), final, !isHandsFreeCommand(text))
        return
      }

      wake()
      showTranscript(text.trim(), final, false)
      if (!final) return

      if (wakeCommand === '') {
        callbacksRef.current.onWake?.()
        return
      }
      sleep()
      setBusy(true)
      Promise.resolve(callbacksRef.current.onCommand(wakeCommand ?? text)).finally(() =>
        setBusy(false),
      )
    },
    [markHearing, showTranscript, sleep, wake],
  )

  useEffect(() => {
    if (!active) return undefined
    let stopped = false
    let recognition
    let restartTimer

    const launch = () => {
      recognition = new Recognition()
      recognition.lang = lang
      recognition.continuous = true
      recognition.interimResults = true
      recognition.onstart = () => {
        setMicReady(true)
        setError('')
      }
      recognition.onspeechstart = markHearing
      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          handleSpeech(event.results[i][0].transcript, event.results[i].isFinal)
        }
      }
      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setError('Microphone access is blocked. Allow it in the browser to use voice.')
          savePreference(false)
          setMicReady(false)
          setActive(false)
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setError(`Microphone error: ${event.error}`)
        }
      }
      // Browsers end continuous recognition periodically; keep listening while active.
      recognition.onend = () => {
        if (!stopped) restartTimer = setTimeout(launch, RESTART_DELAY_MS)
      }
      try {
        recognition.start()
      } catch {
        restartTimer = setTimeout(launch, RESTART_DELAY_MS)
      }
    }

    launch()
    return () => {
      stopped = true
      clearTimeout(restartTimer)
      recognition?.abort()
    }
  }, [active, lang, handleSpeech, markHearing])

  // If the microphone never starts, say so instead of silently showing a listening orb.
  useEffect(() => {
    if (!active || micReady) return undefined
    const timer = setTimeout(
      () =>
        setError(
          'The microphone did not start. Check this site’s microphone permission in the browser, then tap the orb.',
        ),
      MIC_START_TIMEOUT_MS,
    )
    return () => clearTimeout(timer)
  }, [active, micReady])

  useEffect(
    () => () => {
      clearTimeout(sleepTimerRef.current)
      clearTimeout(lingerTimerRef.current)
      clearTimeout(hearingTimerRef.current)
    },
    [],
  )

  const start = useCallback(() => {
    if (!Recognition) return
    setError('')
    savePreference(true)
    setActive(true)
  }, [])

  const stop = useCallback(() => {
    savePreference(false)
    setActive(false)
    setMicReady(false)
    setHearing(false)
    sleep()
    setTranscript({ text: '', final: true, missed: false })
  }, [sleep])

  return { supported, active, micReady, hearing, awake, busy, transcript, error, start, stop }
}
