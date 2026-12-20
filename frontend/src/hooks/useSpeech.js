import { useCallback, useEffect, useState } from 'react'
import { isSpeechSupported, speak, stopSpeaking } from '../utils/speech'

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)

  const say = useCallback((text) => {
    setSpeaking(speak(text, { onEnd: () => setSpeaking(false) }))
  }, [])

  const stop = useCallback(() => {
    stopSpeaking()
    setSpeaking(false)
  }, [])

  useEffect(() => stopSpeaking, [])

  return { say, stop, speaking, supported: isSpeechSupported }
}
