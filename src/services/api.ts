import { SIGN_IN_TO_USE_AI } from "../shared/consts/ai"
import { MicroTask, UnstickResult } from "../types"
import { resolveWebApiUrl } from "./api-url"
import { auth } from "./firebase"
import { createUnstickPayload } from "../shared/utils/unstick-payload"

type FetchFailure = Error & { status?: number }

// Web API failures carry the HTTP status so a caller can say something true
// about a 503 (model busy) rather than a generic "something broke".
function apiError(detail: string, res: Response): FetchFailure {
  const error = new Error(detail) as FetchFailure
  error.status = res.status
  return error
}

export interface UntangleResponse {
  summary: string
  tasks: MicroTask[]
}

async function aiHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser
  if (!user) {
    const error = new Error(SIGN_IN_TO_USE_AI) as FetchFailure
    error.status = 401
    throw error
  }
  const token = await user.getIdToken()
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }
}

export async function apiUntangleBrainDump(
  rawDump: string,
  userEnergyPreference: string = "all",
): Promise<UntangleResponse> {
  const res = await fetch(resolveWebApiUrl("/api/untangle"), {
    method: "POST",
    headers: await aiHeaders(),
    body: JSON.stringify({ rawDump, userEnergyPreference }),
  })

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    throw apiError(errorData.error || "Failed to untangle brain dump", res)
  }

  const data = await res.json()
  // Format tasks with substep structure
  const formattedTasks: MicroTask[] = (data.tasks || []).map((t: any, index: number) => ({
    id: t.id || `task_${Date.now()}_${index}`,
    title: t.title || "Untitled Action",
    firstPhysicalStep: t.firstPhysicalStep || "Open relevant tool or app",
    estimatedMinutes: Number(t.estimatedMinutes) || 10,
    energyLevel: t.energyLevel || "medium",
    category: t.category || "Personal",
    priority: ["high", "medium", "low"].includes(t.priority) ? t.priority : "medium",
    whyItMatters: t.whyItMatters || "Frees up mental RAM and eases overwhelm",
    substeps: Array.isArray(t.substeps)
      ? t.substeps.map((sub: string, sIdx: number) => ({
          id: `sub_${Date.now()}_${index}_${sIdx}`,
          text: typeof sub === "string" ? sub : (sub as any).text,
          completed: false,
        }))
      : [
          {
            id: `sub_${Date.now()}_${index}_0`,
            text: "Start with 2-minute timer",
            completed: false,
          },
          {
            id: `sub_${Date.now()}_${index}_1`,
            text: "Complete first micro piece",
            completed: false,
          },
        ],
    completed: false,
    createdAt: new Date().toISOString(),
  }))

  return {
    summary: data.summary || "I've organized your thoughts into bite-sized momentum.",
    tasks: formattedTasks,
  }
}

export async function apiTranscribeAudio(
  audioBase64: string,
  mimeType: string,
): Promise<{ text: string }> {
  const res = await fetch(resolveWebApiUrl("/api/transcribe-audio"), {
    method: "POST",
    headers: await aiHeaders(),
    body: JSON.stringify({ audioBase64, mimeType }),
  })

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    throw apiError(errData.error || "Failed to transcribe audio with Gemini 3.5", res)
  }

  return res.json()
}

export async function apiBreakdownTask(
  taskTitle: string,
  currentFirstStep?: string,
): Promise<{ easierFirstStep: string; microSteps: string[] }> {
  const res = await fetch(resolveWebApiUrl("/api/breakdown-task"), {
    method: "POST",
    headers: await aiHeaders(),
    body: JSON.stringify({ taskTitle, currentFirstStep }),
  })

  if (!res.ok) {
    throw apiError("Failed to break down task", res)
  }

  return res.json()
}

export async function apiUnstickMe(
  tasks: MicroTask[],
  currentMood: string,
): Promise<UnstickResult> {
  const res = await fetch(resolveWebApiUrl("/api/unstick-me"), {
    method: "POST",
    headers: await aiHeaders(),
    body: JSON.stringify(createUnstickPayload(tasks, currentMood)),
  })

  if (!res.ok) {
    throw apiError("Failed to get unstick advice", res)
  }

  return res.json()
}
