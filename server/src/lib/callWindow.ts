export function callWindowStatus(startMs: number, endMs: number, nowMs: number): 'too-early' | 'open' | 'ended' {
  if (nowMs < startMs - 10 * 60_000) return 'too-early'
  if (nowMs > endMs + 15 * 60_000) return 'ended'
  return 'open'
}
