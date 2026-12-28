import { POST as postBreakdown } from "../app/api/breakdown-task+api"
import { POST as postFirebaseSession } from "../app/api/firebase-session+api"
import { POST as postTranscribe } from "../app/api/transcribe-audio+api"
import { POST as postUnstick } from "../app/api/unstick-me+api"
import { POST as postUntangle } from "../app/api/untangle+api"
import { configureAiGuard } from "../server/ai-guard"
import { AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS } from "../server/consts"
import { configureFirebaseSessionLimiter } from "../server/session-rate-limit"

import { RateLimitDurableObject, createDurableObjectRateLimiter } from "./rate-limit-durable"
import { withRobotsTag } from "./robots"
import { handleApiRequest } from "./router"
import type { WorkerEnv } from "./types"

export { RateLimitDurableObject }

const handlers = {
  "/api/untangle": postUntangle,
  "/api/unstick-me": postUnstick,
  "/api/breakdown-task": postBreakdown,
  "/api/transcribe-audio": postTranscribe,
  "/api/firebase-session": postFirebaseSession,
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    configureAiGuard({
      rateLimiter: createDurableObjectRateLimiter(
        env.RATE_LIMIT,
        AI_RATE_LIMIT_MAX,
        AI_RATE_LIMIT_WINDOW_MS,
      ),
    })
    configureFirebaseSessionLimiter(
      createDurableObjectRateLimiter(env.RATE_LIMIT, AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS, {
        keyPrefix: "firebase-session:",
      }),
    )

    const path = new URL(request.url).pathname
    if (!path.startsWith("/api")) {
      if (env.ASSETS) return env.ASSETS.fetch(request)
      return withRobotsTag(new Response("Not Found", { status: 404 }))
    }

    return withRobotsTag(await handleApiRequest(request, handlers))
  },
}
