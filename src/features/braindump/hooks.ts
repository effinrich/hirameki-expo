import { useMutation } from "@tanstack/react-query"
import { useState } from "react"

import { apiUntangleBrainDump } from "../../services/api"
import { auth } from "../../services/firebase"
import { SIGN_IN_TO_USE_AI } from "../../shared/consts/ai"
import { logError } from "../../shared/utils/logger"
import { errorStatus } from "../../shared/utils/unknown"
import { MicroTask } from "../../types"

function aiCallErrorMessage(error: unknown, fallback: string): string {
  const status = errorStatus(error)
  const message = error instanceof Error ? error.message : ""
  if (status === 401 || message === SIGN_IN_TO_USE_AI) return SIGN_IN_TO_USE_AI
  if (status === 429) return "Too many AI requests. Try again in a few minutes."
  if (status === 503) return "Hira's model is busy right now. Try again in a moment."
  return fallback
}

export function useUntangle(onUntangled: (tasks: MicroTask[]) => void) {
  const [aiSummary, setAiSummary] = useState<string | null>(null)
  const [untangleError, setUntangleError] = useState<string | null>(null)

  const untangleMutation = useMutation({
    mutationFn: ({ rawDump, spoons }: { rawDump: string; spoons: string }) =>
      apiUntangleBrainDump(rawDump, spoons),
    onSuccess: (data) => {
      setAiSummary(data.summary)
      setUntangleError(null)
      onUntangled(data.tasks)
    },
    onError: (error) => {
      logError("Untangle failed:", error)
      setUntangleError(
        aiCallErrorMessage(error, "Couldn't reach Hira right now. Your dump is still here."),
      )
    },
  })

  const handleUntangle = async (rawDump: string, spoonsPreference: string) => {
    if (!auth.currentUser) {
      setUntangleError(SIGN_IN_TO_USE_AI)
      return
    }
    try {
      await untangleMutation.mutateAsync({ rawDump, spoons: spoonsPreference })
    } catch {
      // Surfaced via untangleError; the dump stays in the composer for retry.
    }
  }

  return {
    aiSummary,
    untangleError,
    clearAiSummary: () => setAiSummary(null),
    handleUntangle,
    isUntangling: untangleMutation.isPending,
  }
}
