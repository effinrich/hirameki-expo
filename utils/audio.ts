import { Platform } from "react-native"
import * as FileSystem from "expo-file-system"
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  type AudioRecorder,
} from "expo-audio"

const WEB_MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/aac"]

function pickWebMime(): string {
  if (typeof MediaRecorder === "undefined") return "audio/webm"
  return WEB_MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type)) ?? "audio/webm"
}

function mimeFromBlobType(type: string | undefined, fallback: string) {
  return type?.split(";")[0]?.trim() || fallback
}

export const RECORDING_PRESET = (() => {
  const preset = RecordingPresets.HIGH_QUALITY
  // ponytail: expo-audio 0.3.5 drops options.web; MediaRecorder reads this preset field
  if (Platform.OS === "web") {
    preset.web = { mimeType: pickWebMime(), bitsPerSecond: preset.web?.bitsPerSecond ?? 128000 }
  }
  return preset
})()

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.addEventListener("loadend", () => {
      const dataUrl = reader.result
      if (typeof dataUrl !== "string") {
        reject(new Error("Invalid read result"))
        return
      }
      resolve(dataUrl.slice(dataUrl.indexOf(",") + 1))
    })
    reader.addEventListener("error", () => reject(reader.error ?? new Error("Failed to read audio")))
    reader.readAsDataURL(blob)
  })
}

async function readAudioPayload(uri: string): Promise<{ base64: string; mimeType: string }> {
  if (Platform.OS === "web") {
    const response = await fetch(uri)
    const blob = await response.blob()
    if (uri.startsWith("blob:")) URL.revokeObjectURL(uri)
    const base64 = await blobToBase64(blob)
    return {
      base64,
      mimeType: mimeFromBlobType(blob.type, pickWebMime().split(";")[0] ?? "audio/webm"),
    }
  }

  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  })
  return { base64, mimeType: "audio/m4a" }
}

export async function startRecorder(recorder: AudioRecorder) {
  if (Platform.OS === "web" && typeof window !== "undefined" && !window.isSecureContext) {
    throw new Error("Voice dictation needs a secure (HTTPS) connection.")
  }

  const permission = await requestRecordingPermissionsAsync()
  if (!permission.granted) {
    throw new Error("Microphone permission is required to dictate your brain dump.")
  }

  await setAudioModeAsync({
    allowsRecording: true,
    playsInSilentMode: true,
  })
  await recorder.prepareToRecordAsync()
  recorder.record()
}

export async function stopRecorder(recorder: AudioRecorder) {
  await recorder.stop()
  try {
    await setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    })
  } catch {
    // ponytail: iOS playback hygiene; native file is already saved
  }

  const uri = recorder.uri
  if (!uri) throw new Error("No audio was captured. Try again.")
  const payload = await readAudioPayload(uri)
  if (!payload.base64) throw new Error("No audio was captured. Try again.")
  return payload
}

export async function releaseRecorder(recorder: AudioRecorder) {
  try {
    await recorder.stop()
  } catch {
    // not recording, or already stopped
  } finally {
    const uri = recorder.uri
    if (uri?.startsWith("blob:")) URL.revokeObjectURL(uri)
  }
}

export function recordingErrorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback
}
