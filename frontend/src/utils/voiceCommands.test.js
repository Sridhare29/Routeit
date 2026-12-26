import { describe, expect, it } from 'vitest'
import { extractWakeCommand, interpretCommand, isHandsFreeCommand } from './voiceCommands'

describe('isHandsFreeCommand', () => {
  it('runs route commands without the wake word', () => {
    expect(isHandsFreeCommand('find the route from Avadi to Anna Nagar')).toBe(true)
    expect(isHandsFreeCommand('find the route')).toBe(true)
    expect(isHandsFreeCommand('show the fastest route')).toBe(true)
  })

  it('still needs the wake word for short words and open questions', () => {
    ;['stop', 'help', 'go to sleep', 'dark mode', 'what is the weather', 'which route has more traffic'].forEach(
      (text) => expect(isHandsFreeCommand(text)).toBe(false),
    )
  })
})

describe('extractWakeCommand', () => {
  it('ignores speech without the wake word', () => {
    expect(extractWakeCommand('which route has more traffic')).toBeNull()
    expect(extractWakeCommand('find route from Anna Nagar to OMR')).toBeNull()
  })

  it('wakes on "Hey Root" and returns the command that follows', () => {
    expect(extractWakeCommand('Hey Root')).toBe('')
    expect(extractWakeCommand('hey root, find the route')).toBe('find the route')
    expect(extractWakeCommand('OK Root which route has more traffic?')).toBe(
      'which route has more traffic?',
    )
    expect(extractWakeCommand('swap locations hey root')).toBe('swap locations')
  })

  it('needs a greeting, because root and route are ordinary words', () => {
    expect(extractWakeCommand('root')).toBeNull()
    expect(extractWakeCommand('the root cause of the delay')).toBeNull()
    expect(extractWakeCommand('can you route it through Anna Nagar')).toBeNull()
  })

  it('hears "route" as the name, unless it starts a route request', () => {
    expect(extractWakeCommand('hey route')).toBe('')
    expect(extractWakeCommand('okay route which route is fastest')).toBe('which route is fastest')
    expect(extractWakeCommand('okay route from Anna Nagar to OMR')).toBeNull()
  })

  it('accepts the greeting and name glued together', () => {
    expect(extractWakeCommand('heyroot find the route')).toBe('find the route')
  })

  it('still answers to the old name Routeit', () => {
    expect(extractWakeCommand('Hey Routeit')).toBe('')
    expect(extractWakeCommand('hey route it')).toBe('')
    expect(extractWakeCommand('OK Route it, swap locations')).toBe('swap locations')
    expect(extractWakeCommand('hey rootit find the route')).toBe('find the route')
    expect(extractWakeCommand('heyrouteit find the route')).toBe('find the route')
  })

  it('does not react to other names', () => {
    expect(extractWakeCommand('Hey Jarvis')).toBeNull()
  })
})


describe('interpretCommand', () => {
  it.each([
    ['stop', { type: 'stop' }],
    ['go to sleep', { type: 'sleep' }],
    ['stop listening', { type: 'sleep' }],
    ['help', { type: 'help' }],
    ['say that again', { type: 'repeat' }],
    ['swap locations', { type: 'swap' }],
    ['Switch places.', { type: 'swap' }],
    ['switch to dark mode', { type: 'theme', value: 'dark' }],
    ['light theme', { type: 'theme', value: 'light' }],
    ['read the summary', { type: 'summary' }],
    ['find the route', { type: 'plan' }],
    ['find me the best route', { type: 'plan' }],
    ['report a pothole here', { type: 'report' }],
    ['show the fastest route', { type: 'select', which: 'fastest' }],
    ['select the second route', { type: 'select', which: 'second' }],
    ['show me the best route', { type: 'select', which: 'recommended' }],
    [
      'find route from Anna Nagar to OMR Chennai',
      { type: 'route', origin: 'Anna Nagar', destination: 'OMR Chennai' },
    ],
    ['take me to Kolathur', { type: 'route', destination: 'Kolathur' }],
  ])('maps "%s"', (text, expected) => {
    expect(interpretCommand(text)).toEqual(expected)
  })

  it('treats route and pothole questions as questions, not commands', () => {
    expect(interpretCommand('Which route has more potholes?')).toEqual({
      type: 'ask',
      question: 'which route has more potholes',
    })
    expect(interpretCommand('any potholes reported on the route')).toEqual({
      type: 'ask',
      question: 'any potholes reported on the route',
    })
  })

  it('reports an empty command', () => {
    expect(interpretCommand('  ')).toEqual({ type: 'empty' })
  })
})
