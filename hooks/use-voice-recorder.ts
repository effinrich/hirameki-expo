import { useState } from "react"
import { Alert } from "react-native"
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from "expo-audio"
import * as Haptics from "../utils/haptics"
import { readAudioAsBase64 } from "../utils/audio"
import { transcribeAudio } from "../services/api"

export function useVoiceRecorder(onTranscribed: (text: string) => void) {
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)

  const startRecording = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync()
      if (!permission.granted) {
        Alert.alert("Microphone Needed", "Permission is required to dictate your brain dump.")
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
      console.error("Failed to start recording", err)
    }
  }

  const stopRecording = async () => {
    if (!isRecording) return
    setIsRecording(false)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    try {
      await recorder.stop()
      const uri = recorder.uri
      if (!uri) return

      setIsTranscribing(true)
      const base64Audio = await readAudioAsBase64(uri)

      const response = await transcribeAudio(base64Audio, "audio/m4a")
      if (response && response.text) {
        onTranscribed(response.text)
      }
    } catch (err) {
      console.error("Failed to transcribe", err)
      Alert.alert("Transcription Error", "Could not process audio.")
    } finally {
      setIsTranscribing(false)
    }
  }

  return { isRecording, isTranscribing, startRecording, stopRecording }
}
