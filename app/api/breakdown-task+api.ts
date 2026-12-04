import { Type } from "@google/genai"

import { guardAiRequest, parseJsonBody } from "../../server/ai-guard"
import { JSON_BODY_MAX_BYTES } from "../../server/consts"
import { getAi, getGeminiApiKey } from "../../server/gemini"
import { responseForGeminiError } from "../../server/gemini-errors"
import { logError } from "../../src/shared/utils/logger"
import { asRecord, optionalString } from "../../src/shared/utils/unknown"

// 2. Micro-breakdown of a single stuck task
export async function POST(request: Request) {
  const guarded = await guardAiRequest(request, JSON_BODY_MAX_BYTES)
  if (!guarded.ok) return guarded.response
  const body = asRecord(parseJsonBody(guarded.bodyText))
  const taskTitle = optionalString(body.taskTitle)
  const currentFirstStep = optionalString(body.currentFirstStep)
  try {
    if (!taskTitle) {
      return Response.json({ error: "Task title is required" }, { status: 400 })
    }

    if (!getGeminiApiKey()) {
      return Response.json({
        microSteps: [
          `Open the exact app/tab for "${taskTitle}"`,
          "Look at the first screen",
          "Do one small action and pause",
        ],
        easierFirstStep: `Touch your keyboard and open the relevant app for ${taskTitle}`,
      })
    }

    const prompt = `The user with ADHD is stuck on this task: "${taskTitle}".
Current first step: "${currentFirstStep || ""}".
The task still feels too intimidating or huge.
Break it down into 3-4 ridiculously tiny, friction-free steps that require almost zero willpower to start.
Also provide an even easier physical first step.
Do not estimate how long anything takes. Do not mention minutes, seconds, hours, or timers.`

    const response = await getAi().models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            easierFirstStep: { type: Type.STRING },
            microSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["easierFirstStep", "microSteps"],
        },
      },
    })

    const parsed = JSON.parse(response.text || "{}")
    return Response.json(parsed)
  } catch (err: unknown) {
    const locationResponse = responseForGeminiError(err)
    if (locationResponse) return locationResponse
    logError("Error in /api/breakdown-task:", err)
    return Response.json({
      microSteps: [
        `Open the tool or tab for ${taskTitle || "this task"}`,
        "Open the first screen and glance at it",
        "Type or do one tiny sentence/click",
      ],
      easierFirstStep: "Just sit down and open the screen, nothing more required",
    })
  }
}
