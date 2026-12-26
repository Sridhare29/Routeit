const ASSISTANT_NAMES = new Set(['root', 'roots', 'rut', 'route', 'rout'])
// "Route" and "root" sound the same, so "Hey route from Anna Nagar to OMR" is a route request, not a wake word.
const HOMOPHONES = new Set(['route', 'rout'])
const ROUTE_WORDS_AFTER = new Set(['from', 'to', 'me', 'it', 'the', 'a', 'via', 'through', 'by', 'for', 'in', 'on', 'with'])
// The assistant used to be called Routeit; keep answering to it, with the same tolerance for misspellings.
const LEGACY_NAME = 'routeit'
const GREETINGS = new Set(['hey', 'hi', 'hello', 'ok', 'okay', 'hay'])

export const HELP_TEXT =
  'You can say: find route from one place to another, which route has more traffic, ' +
  'which route has fewer potholes, show the fastest route, swap locations, report a pothole, ' +
  'read the summary, dark mode, or stop.'

function distance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
    }
    previous = current
  }
  return previous[b.length]
}

const letters = (word) => word.toLowerCase().replace(/[^a-z]/g, '')

// The name must follow a greeting, because "root" and "route" are ordinary words. Speech recognition
// rarely spells the legacy name exactly ("route it", "rootit"), so that one allows close matches.
function findWake(words) {
  const normal = words.map(letters)
  for (let i = 0; i < words.length; i += 1) {
    const greeted = i > 0 && GREETINGS.has(normal[i - 1])
    const start = greeted ? i - 1 : i
    const next = normal[i + 1]
    if (
      greeted &&
      ASSISTANT_NAMES.has(normal[i]) &&
      !(HOMOPHONES.has(normal[i]) && next && ROUTE_WORDS_AFTER.has(next))
    ) {
      return { start, end: i + 1 }
    }
    if (greeted && next && distance(normal[i] + next, LEGACY_NAME) <= 1) {
      return { start, end: i + 2 }
    }
    if (normal[i].length >= 6 && distance(normal[i], LEGACY_NAME) <= (greeted ? 2 : 1)) {
      return { start, end: i + 1 }
    }
    // The greeting and name sometimes arrive glued together, as in "heyroot".
    const glued = [...GREETINGS].find((g) => normal[i].startsWith(g))
    if (glued) {
      const rest = normal[i].slice(glued.length)
      if (ASSISTANT_NAMES.has(rest) || (rest.length >= 5 && distance(rest, LEGACY_NAME) <= 1)) {
        return { start: i, end: i + 1 }
      }
    }
  }
  return null
}

// Returns the text spoken with the wake word removed ('' if only the wake word was said),
// or null when the wake word is absent.
export function extractWakeCommand(transcript) {
  const words = transcript.trim().split(/\s+/).filter(Boolean)
  const wake = findWake(words)
  if (!wake) return null
  return [...words.slice(0, wake.start), ...words.slice(wake.end)].join(' ')
}

// Route commands are specific enough to run without the wake word. Short words such as "stop" or
// "help", and open questions, still need "Hey Root" so ordinary conversation never triggers them.
export function isHandsFreeCommand(text) {
  return ['route', 'plan', 'select'].includes(interpretCommand(text).type)
}

const ROUTE_WORDS = {
  first: 'first',
  second: 'second',
  third: 'third',
  fastest: 'fastest',
  shortest: 'shortest',
  easiest: 'easiest',
  recommended: 'recommended',
  best: 'recommended',
}

export function interpretCommand(text) {
  const spoken = text.replace(/[.,!?]/g, ' ').replace(/\s+/g, ' ').trim()
  const command = spoken.toLowerCase()
  if (!command) return { type: 'empty' }
  if (/^(go to sleep|stop listening|good ?bye|bye|sleep)\b/.test(command)) return { type: 'sleep' }
  if (/^(stop|quiet|silence|cancel|be quiet|shut up)\b/.test(command)) return { type: 'stop' }
  if (/^(help|what can you do)\b/.test(command)) return { type: 'help' }
  if (/^(repeat|say that again|say again|what did you say)\b/.test(command)) return { type: 'repeat' }
  if (/^(swap|switch|reverse|flip)\b(?!.*\b(dark|light)\b)/.test(command)) return { type: 'swap' }

  const theme = /\b(dark|light) (mode|theme)\b/.exec(command)
  if (theme) return { type: 'theme', value: theme[1] }

  if (/^(?:read|speak|tell me)\b.*\bsummary\b/.test(command)) return { type: 'summary' }
  if (/\b(report|log|mark)\b.*\bpotholes?\b/.test(command)) return { type: 'report' }

  const select = /^(?:show|select|choose|open|highlight)\b.*\b(first|second|third|fastest|shortest|easiest|recommended|best)\b/.exec(
    command,
  )
  if (select) return { type: 'select', which: ROUTE_WORDS[select[1]] }

  const plan = /^(?:find|show|get|plan)(?: me)?(?: the| a)?(?: best| fastest| quickest| smoothest)? routes?$/.exec(
    command,
  )
  if (plan) return { type: 'plan' }

  // Place names keep the casing they were spoken with.
  const between =
    /^(?:find|show|get|plan|give me|navigate|take me|drive|route|directions?)\b.*?\bfrom (.+?) to (.+)$/i.exec(
      spoken,
    )
  if (between) return { type: 'route', origin: between[1], destination: between[2] }

  const to = /^(?:navigate|take me|go|drive|directions?|route)\s+to (.+)$/i.exec(spoken)
  if (to) return { type: 'route', destination: to[1] }

  return { type: 'ask', question: command }
}
