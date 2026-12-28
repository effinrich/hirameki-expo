import { AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS } from "./consts"
import { type RateLimiter, createRateLimiter } from "./rate-limit"

const defaultSessionLimiter = createRateLimiter(AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS)
let configuredSessionLimiter: RateLimiter | undefined

export function configureFirebaseSessionLimiter(limiter?: RateLimiter): void {
  configuredSessionLimiter = limiter
}

export function getFirebaseSessionRateLimiter(): RateLimiter {
  return configuredSessionLimiter ?? defaultSessionLimiter
}
