export default function MessagePanel({ message, speaking, speechSupported, onSpeak, onStop }) {
  return (
    <section className="message-panel">
      <h2>Route summary</h2>
      <pre>{message}</pre>
      {speechSupported ? (
        <button type="button" onClick={speaking ? onStop : onSpeak}>
          {speaking ? '⏹ Stop voice' : '🔊 Speak summary'}
        </button>
      ) : (
        <p className="hint">Voice is not supported in this browser.</p>
      )}
    </section>
  )
}
