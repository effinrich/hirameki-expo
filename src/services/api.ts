import { SIGN_IN_TO_USE_AI } from "../shared/consts/ai"
import { createUnstickPayload } from "../shared/utils/unstick-payload"
import { MicroTask, PriorityLevel, UnstickResult } from "../types"
import { resolveWebApiUrl } from "./api-url"
import { auth } from "./firebase"

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback
}

function substepText(sub: unknown): string {
  if (typeof sub === "string") return sub
  const text = asRecord(sub).text
  return typeof text === "string" ? text : ""
}

const PRIORITIES = new Set<PriorityLevel>(["high", "medium", "low"])

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback
}

function substepText(sub: unknown): string {
  if (typeof sub === "string") return sub
  const text = asRecord(sub).text
  return typeof text === "string" ? text : ""
}

const PRIORITIES = new Set<PriorityLevel>(["high", "medium", "low"])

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
  const rawTasks = Array.isArray(data.tasks) ? data.tasks : []
  // Format tasks with substep structure
  const formattedTasks: MicroTask[] = rawTasks.map((raw: unknown, index: number) => {
    const t = asRecord(raw)
    const priority = t.priority
    return {
      id: stringOr(t.id, `task_${Date.now()}_${index}`),
      title: stringOr(t.title, "Untitled Action"),
      firstPhysicalStep: stringOr(t.firstPhysicalStep, "Open relevant tool or app"),
      estimatedMinutes: Number(t.estimatedMinutes) || 10,
      energyLevel: stringOr(t.energyLevel, "medium") as MicroTask["energyLevel"],
      category: stringOr(t.category, "Personal"),
      priority: PRIORITIES.has(priority as PriorityLevel) ? (priority as PriorityLevel) : "medium",
      whyItMatters: stringOr(t.whyItMatters, "Frees up mental RAM and eases overwhelm"),
      substeps: Array.isArray(t.substeps)
        ? t.substeps.map((sub: unknown, sIdx: number) => ({
            id: `sub_${Date.now()}_${index}_${sIdx}`,
            text: substepText(sub),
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
    }
  })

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
