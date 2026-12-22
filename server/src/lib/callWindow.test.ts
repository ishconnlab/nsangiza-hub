import { describe, expect, it } from 'vitest'
import { callWindowStatus } from './callWindow'

describe('LiveKit call window', () => {
  const start = Date.parse('2026-12-22T12:00:00Z')
  const end = Date.parse('2026-12-22T12:45:00Z')

  it('rejects token creation before the 10-minute window', () => {
    expect(callWindowStatus(start, end, start - 11 * 60_000)).toBe('too-early')
  })

  it('allows joining inside the pre-call window and session', () => {
    expect(callWindowStatus(start, end, start - 10 * 60_000)).toBe('open')
    expect(callWindowStatus(start, end, start + 30 * 60_000)).toBe('open')
  })

  it('rejects token creation after the grace period', () => {
    expect(callWindowStatus(start, end, end + 16 * 60_000)).toBe('ended')
  })
})
