import { requireOptionalNativeModule } from "expo"

import { canUseOnDevice, type SpeechCapability } from "./speech-capability"

// Expo Go has no ExpoSpeechRecognition binary. requireOptionalNativeModule
// returns null there; never import expo-speech-recognition (it throws on load).
type SpeechRecognitionNative = {
  requestMicrophonePermissionsAsync: () => Promise<{ granted: boolean }>
  addListener: (
    event: "result" | "end",
    callback: (event: {
      results: Array<{ transcript?: string }>
      isFinal?: boolean
    }) => void,
  ) => { remove: () => void }
  start: (options: Record<string, unknown>) => void
  stop: () => void
  abort: () => void
  isRecognitionAvailable: () => boolean
  supportsOnDeviceRecognition: () => boolean
}

type Subscription = { remove: () => void }

const module =
  requireOptionalNativeModule<SpeechRecognitionNative>("ExpoSpeechRecognition")

const unavailable = {
  canUse: canUseOnDevice,

  probe(): SpeechCapability {
    return { recognitionAvailable: false, onDeviceSupported: false }
  },

  async requestPermission(): Promise<boolean> {
    return false
  },

  begin(): void {},

  finish(): Promise<string> {
    return Promise.resolve("")
  },

  abort(): void {},

  release(): void {},
}

function createOnDeviceSpeech(speech: SpeechRecognitionNative) {
  let committed = ""
  let interim = ""
  let listeners: Subscription[] = []
  let session: Promise<string> | null = null
  let resolveSession: ((text: string) => void) | null = null

  function combined(): string {
    return [committed, interim].filter(Boolean).join(" ").trim()
  }

  function release(): void {
    for (const listener of listeners) listener.remove()
    listeners = []
    resolveSession = null
    session = null
  }

  function settle(text: string): void {
    const resolve = resolveSession
    release()
    resolve?.(text)
  }

  return {
    canUse: canUseOnDevice,

    probe(): SpeechCapability {
      return {
        recognitionAvailable: speech.isRecognitionAvailable(),
        onDeviceSupported: speech.supportsOnDeviceRecognition(),
      }
    },

    async requestPermission(): Promise<boolean> {
      const result = await speech.requestMicrophonePermissionsAsync()
      return result.granted
    },

    begin(): void {
      release()
      committed = ""
      interim = ""
      session = new Promise((resolve) => {
        resolveSession = resolve
      })

      listeners = [
        speech.addListener("result", (event) => {
          const piece = event.results[0]?.transcript?.trim() ?? ""
          if (event.isFinal) {
            if (piece) committed = committed ? `${committed} ${piece}` : piece
            interim = ""
          } else {
            interim = piece
          }
        }),
        speech.addListener("end", () => {
          settle(combined())
        }),
      ]

      speech.start({
        lang: "en-US",
        interimResults: true,
        continuous: true,
        requiresOnDeviceRecognition: true,
        addsPunctuation: true,
        iosTaskHint: "dictation",
      })
    },

    finish(): Promise<string> {
      speech.stop()
      return session ?? Promise.resolve(combined())
    },

    abort(): void {
      speech.abort()
      settle("")
    },

    release,
  }
}

export const OnDeviceSpeech = module ? createOnDeviceSpeech(module) : unavailable
