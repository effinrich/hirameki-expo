import type { EnergyLevel, SpoonCount } from "../src/shared/utils/spoons"
import { spoonsFields } from "../src/shared/utils/spoons"
import { asArray, asRecord, pickLiteral, stringOr } from "../src/shared/utils/unknown"
import { createUnstickPayload } from "../src/shared/utils/unstick-payload"

import { postJson } from "./api-client"

export interface MicroTask {
  id: string
  userId?: string
  title: string
  firstPhysicalStep: string
  spoons: SpoonCount
  energyLevel: EnergyLevel
  category: string
  priority?: "high" | "medium" | "low"
  whyItMatters: string
  substeps: {
    id: string
    text: string
    completed: boolean
  }[]
  completed: boolean
  completedAt?: string
  createdAt: string
}

export interface UnstickResult {
  chosenTaskId: string
  reasoning: string
  sparkChallenge: string
}

export interface BreakdownResult {
  easierFirstStep: string
  microSteps: string[]
}

function substepText(sub: unknown): string {
  if (typeof sub === "string") return sub
  return stringOr(asRecord(sub).text, "")
}

export async function untangleBrainDump(
  rawDump: string,
  userSpoonsPreference: string = "all",
): Promise<{ summary: string; tasks: MicroTask[] }> {
  const data = asRecord(await postJson("/api/untangle", { rawDump, userSpoonsPreference }))
  return {
    summary: stringOr(data.summary, ""),
    tasks: asArray(data.tasks).map((raw, index) => {
      const t = asRecord(raw)
      return {
        id: stringOr(t.id, `task_${Date.now()}_${index}`),
        title: stringOr(t.title, "Untitled Action"),
        firstPhysicalStep: stringOr(t.firstPhysicalStep, "Open relevant tool or app"),
        ...spoonsFields(t),
        category: stringOr(t.category, "Personal"),
        priority: pickLiteral(t.priority, ["high", "medium", "low"], "medium"),
        whyItMatters: stringOr(t.whyItMatters, "Frees up mental RAM"),
        substeps: Array.isArray(t.substeps)
          ? t.substeps.map((sub, sIdx) => ({
              id: `sub_${Date.now()}_${index}_${sIdx}`,
              text: substepText(sub),
              completed: false,
            }))
          : [],
        completed: false,
        createdAt: new Date().toISOString(),
      }
    }),
  }
}

export async function transcribeAudio(audioBase64: string, mimeType: string = "audio/m4a") {
  const data = asRecord(await postJson("/api/transcribe-audio", { audioBase64, mimeType }))
  return { text: typeof data.text === "string" ? data.text : undefined }
}

export async function unstickMe(tasks: MicroTask[], currentMood: string): Promise<UnstickResult> {
  const data = asRecord(await postJson("/api/unstick-me", createUnstickPayload(tasks, currentMood)))
  return {
    chosenTaskId: stringOr(data.chosenTaskId, ""),
    reasoning: stringOr(data.reasoning, ""),
    sparkChallenge: stringOr(data.sparkChallenge, ""),
  }
}

export async function breakdownTask(
  taskTitle: string,
  currentFirstStep?: string,
): Promise<BreakdownResult> {
  const data = asRecord(
    await postJson("/api/breakdown-task", { taskTitle, currentFirstStep: currentFirstStep ?? "" }),
  )
  return {
    easierFirstStep: stringOr(data.easierFirstStep, ""),
    microSteps: asArray(data.microSteps)
      .map((item) => (typeof item === "string" ? item.trim() : substepText(item).trim()))
      .filter((text) => text.length > 0),
  }
}
