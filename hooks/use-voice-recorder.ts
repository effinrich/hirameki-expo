import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from "expo-audio"
import { useRef, useState } from "react"
import { Alert } from "react-native"

import { transcribeAudio } from "../services/api"
import { ApiError, friendlyErrorMessage } from "../services/api-client"
import { auth } from "../services/firebase"
import { OnDeviceSpeech } from "../services/on-device-speech"
import { readAudioAsBase64 } from "../utils/audio"
import * as Haptics from "../utils/haptics"

export function useVoiceRecorder(
  onTranscribed: (text: string) => void,
  onError?: (kind: ApiError["kind"] | "unknown", message: string) => void,
) {
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)
  const onDeviceRef = useRef(false)

  const startOnDevice = async () => {
    const granted = await OnDeviceSpeech.requestPermission()
    if (!granted) {
      Alert.alert("Microphone Needed", "Permission is required to dictate your brain dump.")
      return
    }
    OnDeviceSpeech.begin()
    onDeviceRef.current = true
    setIsRecording(true)
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }

  const startRecording = async () => {
    try {
      if (OnDeviceSpeech.canUse(OnDeviceSpeech.probe())) {
        await startOnDevice()
        return
      }

      if (!auth.currentUser) {
        onError?.("sign-in", "Sign in to use AI")
        return
      }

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
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    } catch (err: unknown) {
      console.error("Failed to start recording", err)
      onError?.("unknown", "Couldn't start the microphone. Try again.")
    }
  }

  const stopRecording = async () => {
    if (onDeviceRef.current) {
      setIsRecording(false)
      setIsTranscribing(true)
      try {
        const text = await OnDeviceSpeech.finish()
        if (text.trim()) onTranscribed(text.trim())
        else onError?.("unknown", "No words came back. Try speaking a little longer.")
      } catch {
        onError?.("unknown", "Could not process speech on this device.")
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      } finally {
        onDeviceRef.current = false
        setIsTranscribing(false)
      }
      return
    }

    if (!isRecording) return
    setIsRecording(false)
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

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
      const busy = err instanceof ApiError && (err.status === 429 || err.status === 503)
      if (busy) console.warn("Transcription busy", err.cause ?? err.message)
      else console.error("Failed to transcribe", err)
      onError?.(err instanceof ApiError ? err.kind : "unknown", friendlyErrorMessage(err))
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setIsTranscribing(false)
    }
  }

  return { isRecording, isTranscribing, startRecording, stopRecording }
}
