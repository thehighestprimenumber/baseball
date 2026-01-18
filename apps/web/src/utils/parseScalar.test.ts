import { describe, expect, it } from 'vitest'
import { parseScalar } from './parseScalar'

describe('parseScalar', () => {
  it('returns null for empty/whitespace', () => {
    expect(parseScalar('')).toBeNull()
    expect(parseScalar('   ')).toBeNull()
  })

  it('parses integers and floats', () => {
    expect(parseScalar('0')).toBe(0)
    expect(parseScalar('-12')).toBe(-12)
    expect(parseScalar('3.14')).toBe(3.14)
    expect(parseScalar('  42 ')).toBe(42)
  })

  it('keeps non-scalars as trimmed strings', () => {
    expect(parseScalar('  hello ')).toBe('hello')
    expect(parseScalar('01')).toBe(1) // numeric by design
    expect(parseScalar('1.2.3')).toBe('1.2.3')
  })
})

