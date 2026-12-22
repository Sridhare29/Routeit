import { useState } from 'react'

const EXAMPLES = [
  'Which route has more traffic?',
  'Which route has more potholes?',
  'Which route is the biggest diversion?',
]

export default function AskPanel({ disabled, loading, voice, onAsk }) {
  const [question, setQuestion] = useState('')

  const submit = (text) => {
    const trimmed = text.trim()
    if (trimmed) onAsk(trimmed)
  }

  return (
    <section className="ask-panel">
      <h2>Ask about the routes</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit(question)
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. which route has more traffic?"
          disabled={disabled}
        />
        {voice.supported && (
          <button
            type="button"
            className={voice.listening ? 'mic listening' : 'mic'}
            onClick={voice.listening ? voice.stop : voice.start}
            disabled={disabled || loading}
            aria-label={voice.listening ? 'Stop listening' : 'Ask by voice'}
          >
            🎤
          </button>
        )}
        <button type="submit" disabled={disabled || loading}>
          Ask
        </button>
      </form>
      {voice.listening && <p className="hint">Listening… speak your question.</p>}
      {voice.error && <p className="error">{voice.error}</p>}
      {!voice.supported && (
        <p className="hint">Voice input needs Chrome or Edge. You can still type.</p>
      )}
      <div className="examples">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            disabled={disabled || loading}
            onClick={() => {
              setQuestion(example)
              submit(example)
            }}
          >
            {example}
          </button>
        ))}
      </div>
    </section>
  )
}
