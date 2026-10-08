export interface RateLimiter {
  allow: (uid: string, now?: number) => boolean
  reset: () => void
}

export function createRateLimiter(maxHits: number, windowMs: number): RateLimiter {
  const hits = new Map<string, number[]>()

  return {
    allow(uid: string, now = Date.now()): boolean {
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
