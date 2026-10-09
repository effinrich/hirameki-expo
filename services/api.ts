import { asArray, asRecord, pickLiteral, stringOr } from "../src/shared/utils/unknown"
import { createUnstickPayload } from "../src/shared/utils/unstick-payload"
import { postJson } from "./api-client"

export interface MicroTask {
  id: string
  userId?: string
  title: string
  firstPhysicalStep: string
  estimatedMinutes: number
  energyLevel: "low" | "medium" | "high"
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

function substepText(sub: unknown): string {
  if (typeof sub === "string") return sub
  return stringOr(asRecord(sub).text, "")
}

export async function untangleBrainDump(
  rawDump: string,
  userEnergyPreference: string = "all",
): Promise<{ summary: string; tasks: MicroTask[] }> {
  const data = asRecord(await postJson("/api/untangle", { rawDump, userEnergyPreference }))
  return {
    summary: stringOr(data.summary, ""),
    tasks: asArray(data.tasks).map((raw, index) => {
      const t = asRecord(raw)
      return {
        id: stringOr(t.id, `task_${Date.now()}_${index}`),
        title: stringOr(t.title, "Untitled Action"),
        firstPhysicalStep: stringOr(t.firstPhysicalStep, "Open relevant tool or app"),
        estimatedMinutes: Number(t.estimatedMinutes) || 10,
        energyLevel: pickLiteral(t.energyLevel, ["low", "medium", "high"], "medium"),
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
