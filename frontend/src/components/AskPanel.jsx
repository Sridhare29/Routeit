import { useState } from 'react'

const EXAMPLES = [
  'Which route has more traffic?',
  'Which route has more potholes?',
  'Which route is the biggest diversion?',
]

export default function AskPanel({ loading, onAsk }) {
  const [question, setQuestion] = useState('')

  const submit = (text) => {
    const trimmed = text.trim()
    if (trimmed) onAsk(trimmed)
  }

  return (
    <section className="ask-panel">
      <h3>Ask about the routes</h3>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit(question)
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="For example, which route has more traffic?"
          aria-label="Your question"
        />
        <button type="submit" className="btn btn-primary button-sm" disabled={loading}>
          Ask
        </button>
      </form>
      <div className="examples">
        {EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            className="chip"
            disabled={loading}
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
