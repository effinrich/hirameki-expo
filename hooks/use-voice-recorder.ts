import { useCallback, useEffect, useRef, useState } from "react"
import { Alert } from "react-native"
import { useAudioRecorder } from "expo-audio"
import * as Haptics from "../utils/haptics"
import {
  RECORDING_PRESET,
  recordingErrorMessage,
  releaseRecorder,
  startRecorder,
  stopRecorder,
} from "../utils/audio"
import { transcribeAudio } from "../services/api"

export function useVoiceRecorder(onTranscribed: (text: string) => void) {
  const recorder = useAudioRecorder(RECORDING_PRESET)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const busyRef = useRef(false)

  useEffect(() => {
    return () => {
      void releaseRecorder(recorder)
    }
  }, [recorder])

  const startRecording = useCallback(async () => {
    if (busyRef.current || isRecording || isTranscribing) return
    busyRef.current = true
    try {
      await startRecorder(recorder)
      setIsRecording(true)
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    } catch (err: unknown) {
      setIsRecording(false)
      try {
        await releaseRecorder(recorder)
      } catch {
        // already released
      }
      Alert.alert("Microphone Needed", recordingErrorMessage(err, "Could not start recording."))
    } finally {
      busyRef.current = false
    }
  }, [isRecording, isTranscribing, recorder])

  const stopRecording = useCallback(async () => {
    if ((!isRecording && !recorder.isRecording) || busyRef.current) return
    busyRef.current = true
    setIsRecording(false)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    try {
      const payload = await stopRecorder(recorder)
      setIsTranscribing(true)
      const response = await transcribeAudio(payload.base64, payload.mimeType)
      if (response?.text) onTranscribed(response.text)
      else {
        Alert.alert("Transcription Error", "Nothing to transcribe. Try speaking a bit longer.")
      }
    } catch (err) {
      Alert.alert(
        "Transcription Error",
        recordingErrorMessage(err, "Could not process audio."),
      )
    } finally {
      setIsTranscribing(false)
      busyRef.current = false
    }
  }, [isRecording, onTranscribed, recorder])

  return { isRecording, isTranscribing, startRecording, stopRecording }
}
