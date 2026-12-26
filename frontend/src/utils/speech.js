export const isSpeechSupported =
  typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text, { lang = 'en-IN', onEnd } = {}) {
  if (!isSpeechSupported) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  utterance.onend = () => onEnd?.()
  utterance.onerror = () => onEnd?.()
  window.speechSynthesis.speak(utterance)
  return true
}

export function isSpeakingNow() {
  return isSpeechSupported && window.speechSynthesis.speaking
}

export function stopSpeaking() {
  if (isSpeechSupported) window.speechSynthesis.cancel()
}
