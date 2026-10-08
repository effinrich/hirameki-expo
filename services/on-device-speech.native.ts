import {
  ExpoSpeechRecognitionModule,
  isRecognitionAvailable,
  supportsOnDeviceRecognition,
} from "expo-speech-recognition"
import { canUseOnDevice, type SpeechCapability } from "./speech-capability"

type Subscription = { remove: () => void }

export class OnDeviceSpeech {
  static canUse = canUseOnDevice

  private static committed = ""
  private static interim = ""
  private static listeners: Subscription[] = []
  private static session: Promise<string> | null = null
  private static resolveSession: ((text: string) => void) | null = null

  static probe(): SpeechCapability {
    return {
      recognitionAvailable: isRecognitionAvailable(),
      onDeviceSupported: supportsOnDeviceRecognition(),
    }
  }

  static async requestPermission(): Promise<boolean> {
    const result = await ExpoSpeechRecognitionModule.requestMicrophonePermissionsAsync()
    return result.granted
  }

  static begin(): void {
    this.release()
    this.committed = ""
    this.interim = ""
    this.session = new Promise((resolve) => {
      this.resolveSession = resolve
    })

    this.listeners = [
      ExpoSpeechRecognitionModule.addListener("result", (event) => {
        const piece = event.results[0]?.transcript?.trim() ?? ""
        if (event.isFinal) {
          if (piece) this.committed = this.committed ? `${this.committed} ${piece}` : piece
          this.interim = ""
        } else {
          this.interim = piece
        }
      }),
      ExpoSpeechRecognitionModule.addListener("end", () => {
        this.settle(this.combined())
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
  }

  static finish(): Promise<string> {
    ExpoSpeechRecognitionModule.stop()
    return this.session ?? Promise.resolve(this.combined())
  }

  static abort(): void {
    ExpoSpeechRecognitionModule.abort()
    this.settle("")
  }

  static release(): void {
    for (const listener of this.listeners) listener.remove()
    this.listeners = []
    this.resolveSession = null
    this.session = null
  }

  private static combined(): string {
    return [this.committed, this.interim].filter(Boolean).join(" ").trim()
  }

  private static settle(text: string): void {
    const resolve = this.resolveSession
    this.release()
    resolve?.(text)
  }
}
