import { canUseOnDevice, type SpeechCapability } from "./speech-capability"

export const OnDeviceSpeech = {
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
