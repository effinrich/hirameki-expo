export type SpeechCapability = {
  recognitionAvailable: boolean
  onDeviceSupported: boolean
}

export function canUseOnDevice(capability: SpeechCapability): boolean {
  return capability.recognitionAvailable && capability.onDeviceSupported
}
