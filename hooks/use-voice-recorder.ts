import { useState } from "react"
import { Alert, Linking } from "react-native"
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from "expo-audio"
import * as Haptics from "../utils/haptics"
import { readAudioAsBase64 } from "../utils/audio"
import { transcribeAudio } from "../services/api"
import { ApiError, friendlyErrorMessage } from "../services/api-client"

export function useVoiceRecorder(
  onTranscribed: (text: string) => void,
  onError?: (kind: ApiError["kind"] | "unknown", message: string) => void,
) {
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)

  const startRecording = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync()
      if (!permission.granted) {
        Alert.alert(
          "Microphone Needed",
          "Permission is required to dictate your brain dump. You can turn it on in Settings.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() },
          ],
        )
        return
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      })

      await recorder.prepareToRecordAsync()
      recorder.record()
      setIsRecording(true)
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    } catch (err: unknown) {
      console.warn("Failed to start recording", err)
      onError?.("unknown", "Couldn't start the microphone. Try again.")
    }
  }

  const stopRecording = async () => {
    if (!isRecording) return
    setIsRecording(false)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    try {
      await recorder.stop()
      const uri = recorder.uri
      if (!uri) {
        onError?.("unknown", "Nothing was recorded. Hold Speak a bit longer, then stop.")
        return
      }

      setIsTranscribing(true)
      const base64Audio = await readAudioAsBase64(uri)

      const response = await transcribeAudio(base64Audio, "audio/m4a")
      if (response?.text?.trim()) {
        onTranscribed(response.text.trim())
      } else {
        onError?.("unknown", "No words came back. Try speaking a little longer.")
      }
    } catch (err) {
      // 429/503 are expected under free-tier load — banner already tells the user.
      const busy =
        err instanceof ApiError && (err.status === 429 || err.status === 503)
      // StatusBanner already shows the message — keep Metro terminal noise as warn only.
      console.warn("Failed to transcribe", err instanceof Error ? err.message : err)
      onError?.(
        err instanceof ApiError ? err.kind : "unknown",
        friendlyErrorMessage(err),
      )
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setIsTranscribing(false)
    }
  }

  return { isRecording, isTranscribing, startRecording, stopRecording }
}
