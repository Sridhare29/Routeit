function OrbArt() {
  return (
    <svg className="orb-art" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle className="orb-ring orb-ring-outer" cx="60" cy="60" r="56" />
      <circle className="orb-ring orb-ring-mid" cx="60" cy="60" r="46" />
      <circle className="orb-ring orb-ring-inner" cx="60" cy="60" r="36" />
      <circle className="orb-core" cx="60" cy="60" r="22" />
      <path className="orb-mark" d="M60 48 71 67H49Z" />
    </svg>
  )
}

const LABELS = {
  off: 'Voice is off',
  starting: 'Starting microphone…',
  waiting: 'Say “Hey Root”',
  hearing: 'Hearing you…',
  listening: 'Listening for your command',
  thinking: 'Working on it',
  speaking: 'Speaking',
}

// The voice assistant: an orb docked over the map, with live captions of what you say and the reply.
export default function AssistantDock({ assistant, speaking, reply }) {
  const { supported, active, micReady, hearing, awake, busy, transcript, error, start, stop } = assistant

  if (!supported) {
    return (
      <section className="assistant-dock" data-state="off" aria-label="Root voice assistant">
        <div className="captions">
          <p className="caption-hint">
            Voice needs Chrome or Edge. Open “Type or tap instead” to use Routeit.
          </p>
        </div>
      </section>
    )
  }

  let state = 'off'
  if (active) {
    if (speaking) state = 'speaking'
    else if (busy) state = 'thinking'
    else if (awake) state = 'listening'
    else if (hearing) state = 'hearing'
    else if (!micReady) state = 'starting'
    else state = 'waiting'
  }

  return (
    <section className="assistant-dock" data-state={state} aria-label="Root voice assistant">
      <div className="captions" aria-live="polite">
        {transcript.text && (
          <>
            <p className={`caption-line caption-you ${transcript.final ? 'is-final' : 'is-interim'}`}>
              <span className="caption-who">You</span>
              {transcript.text}
            </p>
            {transcript.missed && transcript.final && (
              <p className="caption-note">Say “Hey Root” first, then your command.</p>
            )}
          </>
        )}
        {reply && (
          <p className="caption-line caption-bot">
            <span className="caption-who">Root</span>
            {reply}
          </p>
        )}
        {!transcript.text && !reply && (
          <p className="caption-hint">
            {active
              ? 'Say “Hey Root”, then your command. For example, “find route from Anna Nagar to OMR”.'
              : 'Tap the orb to wake Root, then speak.'}
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
      <button
        type="button"
        className="orb"
        onClick={active ? stop : start}
        aria-pressed={active}
        aria-label={active ? 'Turn voice off' : 'Turn voice on'}
      >
        <OrbArt />
      </button>
      <p className="orb-label">{LABELS[state]}</p>
    </section>
  )
}
