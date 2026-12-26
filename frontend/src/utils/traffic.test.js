import { describe, expect, it, vi } from 'vitest'
import { trafficSegments } from './traffic'

describe('trafficSegments', () => {
  const path = ['a', 'b', 'c', 'd']

  it('colors slow and jam segments with shared boundary points', () => {
    expect(trafficSegments(path, [
      { start_index: 0, end_index: 1, speed: 'NORMAL' },
      { start_index: 1, end_index: 2, speed: 'SLOW' },
      { start_index: 2, end_index: 3, speed: 'TRAFFIC_JAM' },
    ])).toEqual([
      { path: ['b', 'c'], color: '#e37400' },
      { path: ['c', 'd'], color: '#d93025' },
    ])
  })

  it('leaves unavailable or invalid intervals on the base route', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(trafficSegments(path)).toEqual([])
    expect(trafficSegments(path, [
      { start_index: -1, end_index: 1, speed: 'SLOW' },
      { start_index: 1, end_index: 4, speed: 'TRAFFIC_JAM' },
      { start_index: 2, end_index: 2, speed: 'SLOW' },
      { start_index: 0, end_index: 1, speed: 'UNKNOWN' },
    ])).toEqual([])
    expect(warn).toHaveBeenCalledTimes(3)
    warn.mockRestore()
  })
})
