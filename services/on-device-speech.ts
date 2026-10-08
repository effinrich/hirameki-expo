import { canUseOnDevice, type SpeechCapability } from "./speech-capability"

export class OnDeviceSpeech {
  static canUse = canUseOnDevice

  static probe(): SpeechCapability {
    return { recognitionAvailable: false, onDeviceSupported: false }
  }

  static async requestPermission(): Promise<boolean> {
    return false
  }

  static begin(): void {}

  static finish(): Promise<string> {
    return Promise.resolve("")
  }

  static abort(): void {}

  static release(): void {}
}
