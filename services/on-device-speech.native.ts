import {
  ExpoSpeechRecognitionModule,
  isRecognitionAvailable,
  supportsOnDeviceRecognition,
} from "expo-speech-recognition"

import { canUseOnDevice, type SpeechCapability } from "./speech-capability"

type Subscription = { remove: () => void }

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

export const OnDeviceSpeech = {
  canUse: canUseOnDevice,

  probe(): SpeechCapability {
    return {
      recognitionAvailable: isRecognitionAvailable(),
      onDeviceSupported: supportsOnDeviceRecognition(),
    }
  },

  async requestPermission(): Promise<boolean> {
    const result = await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync()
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
      ExpoSpeechRecognitionModule.addListener("result", (event) => {
        const piece = event.results[0]?.transcript?.trim() ?? ""
        if (event.isFinal) {
          if (piece) committed = committed ? `${committed} ${piece}` : piece
          interim = ""
        } else {
          interim = piece
        }
      }),
      ExpoSpeechRecognitionModule.addListener("end", () => {
        settle(combined())
      }),
    ]

    ExpoSpeechRecognitionModule.start({
      lang: "en-US",
      interimResults: true,
      continuous: true,
      requiresOnDeviceRecognition: true,
      addsPunctuation: true,
      iosTaskHint: "dictation",
    })
  },

  finish(): Promise<string> {
    ExpoSpeechRecognitionModule.stop()
    return session ?? Promise.resolve(combined())
  },

  abort(): void {
    ExpoSpeechRecognitionModule.abort()
    settle("")
  },

  release,
}
