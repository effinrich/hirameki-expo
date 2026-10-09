import { guardAiRequest, parseJsonBody } from "../../server/ai-guard"
import { TRANSCRIBE_BODY_MAX_BYTES } from "../../server/consts"
import { getAi, getGeminiApiKey } from "../../server/gemini"
import { responseForGeminiError } from "../../server/gemini-errors"
import { logError } from "../../src/shared/utils/logger"
import { asRecord, optionalString } from "../../src/shared/utils/unknown"

// Audio Transcription endpoint using gemini-3.5-transcribe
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

    const cleanMime = mimeType || "audio/webm"
    // Clean data if it contains data URI prefix
    const base64Data = audioBase64.replace(/^data:audio\/\w+;base64,/, "")

    const response = await getAi().models.generateContent({
      model: "gemini-3.5-transcribe",
      contents: [
        {
          inlineData: {
            mimeType: cleanMime,
            data: base64Data,
          },
        },
        {
          text: "Transcribe this spoken audio accurately. Output only the verbatim transcription text without conversational filler, intros, or summaries.",
        },
      ],
    })

    const transcription = response.text?.trim() || ""
    return Response.json({ text: transcription })
  } catch (err: unknown) {
    const locationResponse = responseForGeminiError(err)
    if (locationResponse) return locationResponse
    logError("Error in /api/transcribe-audio:", err)
    return Response.json(
      {
        error: "Audio transcription failed",
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    )
  }
}
