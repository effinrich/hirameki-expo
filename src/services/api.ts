import { SIGN_IN_TO_USE_AI } from "../shared/consts/ai"
import { asRecord, pickLiteral, stringOr } from "../shared/utils/unknown"
import { createUnstickPayload } from "../shared/utils/unstick-payload"
import { MicroTask, UnstickResult } from "../types"
import { resolveWebApiUrl } from "./api-url"
import { auth } from "./firebase"

function substepText(sub: unknown): string {
  if (typeof sub === "string") return sub
  return stringOr(asRecord(sub).text, "")
}

// Web API failures carry the HTTP status so a caller can say something true
// about a 503 (model busy) rather than a generic "something broke".
function apiError(detail: string, res: Response) {
  return Object.assign(new Error(detail), { status: res.status })
}

export interface UntangleResponse {
  summary: string
  tasks: MicroTask[]
}

async function aiHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser
  if (!user) {
    throw Object.assign(new Error(SIGN_IN_TO_USE_AI), { status: 401 })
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
    throw apiError(errorData.error || "Failed to break down brain dump", res)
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
      energyLevel: pickLiteral(t.energyLevel, ["low", "medium", "high"], "medium"),
      category: stringOr(t.category, "Personal"),
      priority: pickLiteral(priority, ["high", "medium", "low"], "medium"),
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
              text: "Start the first tiny piece",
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
