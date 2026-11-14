export interface RateLimiter {
  allow: (uid: string, now?: number) => boolean | Promise<boolean>
  reset: () => void
}

export function createRateLimiter(maxHits: number, windowMs: number): RateLimiter {
  const hits = new Map<string, number[]>()
  let lastSweep: number | undefined

  function sweepExpired(now: number) {
    if (lastSweep !== undefined && now - lastSweep < windowMs) return
    lastSweep = now
    for (const [uid, timestamps] of hits) {
      const active = timestamps.filter((stamp) => now - stamp < windowMs)
      if (active.length === 0) hits.delete(uid)
      else hits.set(uid, active)
    }
  }

  return {
    allow(uid: string, now = Date.now()): boolean {
      sweepExpired(now)
      const recent = (hits.get(uid) ?? []).filter((stamp) => now - stamp < windowMs)
      if (recent.length >= maxHits) {
        hits.set(uid, recent)
        return false
      }
      recent.push(now)
      hits.set(uid, recent)
      return true
    },
    reset() {
      hits.clear()
    },
  }
}
