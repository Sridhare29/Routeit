import { SpeakerHigh, Stop } from '@phosphor-icons/react'

export default function MessagePanel({ message, speaking, speechSupported, onSpeak, onStop }) {
  return (
    <section className="panel message-panel">
      <h2>Route summary</h2>
      <pre>{message}</pre>
      {speechSupported ? (
        <button type="button" className="btn btn-secondary button-sm" onClick={speaking ? onStop : onSpeak}>
          {speaking ? <Stop size={16} weight="fill" /> : <SpeakerHigh size={16} />}
          {speaking ? 'Stop voice' : 'Speak summary'}
        </button>
      ) : (
        <p className="hint">Voice is not supported in this browser.</p>
      )}
    </section>
  )
}
