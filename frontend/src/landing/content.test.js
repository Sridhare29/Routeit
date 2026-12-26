import { describe, expect, it } from 'vitest'
import * as content from './content'

function collectStrings(value, found = []) {
  if (typeof value === 'string') found.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, found))
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => collectStrings(item, found))
  return found
}

const copy = collectStrings(content)
const BANNED = ['revolutionize', 'supercharge', 'cutting edge', 'effortless', 'world class', 'next level']

describe('landing copy rules', () => {
  it('has no hyphens inside text', () => {
    expect(copy.filter((text) => text.includes('-'))).toEqual([])
  })

  it('avoids banned filler phrases', () => {
    const lower = copy.map((text) => text.toLowerCase())
    BANNED.forEach((phrase) => expect(lower.some((text) => text.includes(phrase))).toBe(false))
  })

  it('uses exclamation free system text', () => {
    expect(copy.filter((text) => text.includes('!'))).toEqual([])
  })
})
