import { useCallback, useEffect, useRef, useState } from 'react'

const Recognition =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null

export function useVoiceInput({ onResult, lang = 'en-IN' }) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const recognitionRef = useRef(null)
  const onResultRef = useRef(onResult)

  useEffect(() => {
    onResultRef.current = onResult
  }, [onResult])

  const start = useCallback(() => {
    if (!Recognition) return
    setError('')
    const recognition = new Recognition()
    recognition.lang = lang
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => onResultRef.current(event.results[0][0].transcript)
    recognition.onerror = (event) => setError(`Microphone error: ${event.error}`)
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    setListening(true)
    recognition.start()
  }, [lang])

  const stop = useCallback(() => recognitionRef.current?.stop(), [])

  useEffect(() => () => recognitionRef.current?.abort(), [])

  return { start, stop, listening, error, supported: Boolean(Recognition) }
}
