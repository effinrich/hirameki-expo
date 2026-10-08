import { GoogleGenAI } from "@google/genai"

export function getGeminiApiKey(): string {
  return process.env.GEMINI_API_KEY || ""
}

let cachedAi: GoogleGenAI | undefined

export function getAi(): GoogleGenAI {
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey: getGeminiApiKey(),
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  }
  return cachedAi
}

export function resetGeminiClient(): void {
  cachedAi = undefined
}
