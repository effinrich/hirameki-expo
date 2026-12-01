import { guardAiRequest, parseJsonBody } from "../../server/ai-guard"
import { TRANSCRIBE_BODY_MAX_BYTES } from "../../server/consts"
import { getAi, getGeminiApiKey } from "../../server/gemini"
import { responseForGeminiError } from "../../server/gemini-errors"
import { logError } from "../../src/shared/utils/logger"
import { asRecord, optionalString } from "../../src/shared/utils/unknown"

function transcriptionText(result: unknown): string {
  if (!result || typeof result !== "object") return ""
  const interaction = result as {
    output_text?: string
    outputs?: Array<{ type?: string; text?: string }>
  }
  if (typeof interaction.output_text === "string" && interaction.output_text.trim()) {
    return interaction.output_text.trim()
  }
  const texts = (interaction.outputs ?? [])
    .filter((block) => block?.type === "text" && typeof block.text === "string")
    .map((block) => block.text!.trim())
    .filter(Boolean)
  return texts.join("\n").trim()
}

function generateText(result: { text?: string }): string {
  const text = result.text?.trim() ?? ""
  if (!text || text === "NO_SPEECH") return ""
  return text
}

function isTransient(err: unknown): boolean {
  const message =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: unknown }).message)
      : String(err)
  return /\b429\b|\b503\b|rate limit|high demand|UNAVAILABLE|timed? ?out|timeout/i.test(message)
}

function clientError(err: unknown): { status: number; details: string } {
  const message =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: unknown }).message)
      : String(err)
  if (/\b429\b|rate limit/i.test(message)) {
    return {
      status: 429,
      details: "Transcription is rate-limited right now. Wait a minute and try again.",
    }
  }
  if (/\b503\b|high demand|UNAVAILABLE|timed? ?out|timeout/i.test(message)) {
    return {
      status: 503,
      details: "Transcription is busy. Try again in a moment.",
    }
  }
  return { status: 500, details: message }
}

async function transcribeWithInteractions(base64Data: string, mimeType: string) {
  // Dedicated STT model — Interactions API only (generateContent rejects this model).
  return getAi().interactions.create({
    model: "gemini-3.5-transcribe",
    input: [
      {
        type: "audio",
        data: base64Data,
        mime_type: mimeType as "audio/m4a",
      },
    ],
  })
}

async function transcribeWithFlash(base64Data: string, mimeType: string) {
  // Fallback when the STT model is rate-limited / overloaded.
  // Expo m4a is AAC-in-MP4; generateContent prefers audio/mp4 for that container.
  const flashMime = mimeType === "audio/m4a" || mimeType === "audio/aac" ? "audio/mp4" : mimeType
  return getAi().models.generateContent({
    model: "gemini-3.8-flash",
    contents: [
      { inlineData: { mimeType: flashMime, data: base64Data } },
      {
        text: "Transcribe this audio. If there is no speech, say NO_SPEECH. Output only the transcript or NO_SPEECH.",
      },
    ],
  })
}

// Audio transcription via Gemini (Interactions STT, flash generateContent fallback).
export async function POST(request: Request) {
  const guarded = await guardAiRequest(request, TRANSCRIBE_BODY_MAX_BYTES)
  if (!guarded.ok) return guarded.response
  try {
    const body = asRecord(parseJsonBody(guarded.bodyText))
    const audioBase64 = optionalString(body.audioBase64)
    const mimeType = optionalString(body.mimeType)
    if (!audioBase64) {
      return Response.json({ error: "audioBase64 payload is required" }, { status: 400 })
    }

    if (!getGeminiApiKey()) {
      return Response.json({
        text: "I have so many tasks today: need to respond to the dentist appointment, finish the quarterly budget for work, and clear my desk.",
      })
    }

    const cleanMime =
      typeof mimeType === "string" && mimeType.startsWith("audio/") ? mimeType : "audio/m4a"
    const base64Data = String(audioBase64).replace(/^data:.*?;base64,/, "")

    try {
      const result = await transcribeWithInteractions(base64Data, cleanMime)
      return Response.json({ text: transcriptionText(result) })
    } catch (primary: unknown) {
      if (!isTransient(primary)) throw primary
      console.warn(
        "gemini-3.5-transcribe busy; falling back to gemini-3.8-flash:",
        primary instanceof Error ? primary.message : primary,
      )
      const fallback = await transcribeWithFlash(base64Data, cleanMime)
      return Response.json({ text: generateText(fallback) })
    }
  } catch (err: unknown) {
    const locationResponse = responseForGeminiError(err)
    if (locationResponse) return locationResponse
    logError("Error in /api/transcribe-audio:", err)
    const { status, details } = clientError(err)
    return Response.json({ error: "Audio transcription failed", details }, { status })
  }
}
