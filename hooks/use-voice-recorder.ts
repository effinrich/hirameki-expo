import { Audio } from "expo-av"
import { useRef, useState } from "react"
import { Alert } from "react-native"

import { transcribeAudio } from "../services/api"
import { SIGN_IN_TO_USE_AI } from "../services/api-client"
import { auth } from "../services/firebase"
import { OnDeviceSpeech } from "../services/on-device-speech"
import { logError } from "../src/shared/utils/logger"
import { readAudioAsBase64 } from "../utils/audio"
import * as Haptics from "../utils/haptics"

const MIC_DENIED_TITLE = "Microphone Needed"
const MIC_DENIED_MESSAGE =
  "Permission is required to dictate your brain dump. Enable the microphone in Settings and try again."

export function useVoiceRecorder(onTranscribed: (text: string) => void) {
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recording, setRecording] = useState<Audio.Recording | null>(null)
  const onDeviceRef = useRef(false)

  const startOnDevice = async () => {
    const granted = await OnDeviceSpeech.requestPermission()
    if (!granted) {
      Alert.alert(MIC_DENIED_TITLE, MIC_DENIED_MESSAGE)
      return
    }
    OnDeviceSpeech.begin()
    onDeviceRef.current = true
    setIsRecording(true)
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    return
  }

  const startServerRecording = async () => {
    if (!auth.currentUser) {
      Alert.alert(SIGN_IN_TO_USE_AI, "Sign in with Google to transcribe a brain dump.")
      return
    }
    const permission = await Audio.requestPermissionsAsync()
    if (!permission.granted) {
      Alert.alert(MIC_DENIED_TITLE, MIC_DENIED_MESSAGE)
      return
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    })

    const { recording: newRecording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY,
    )
    onDeviceRef.current = false
    setRecording(newRecording)
    setIsRecording(true)
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    return
  }

  const startRecording = async () => {
    try {
      if (OnDeviceSpeech.canUse(OnDeviceSpeech.probe())) {
        await startOnDevice()
        return
      }
      await startServerRecording()
    } catch (err: unknown) {
      logError("Failed to start recording", err)
    }
  }

  const stopOnDevice = async () => {
    setIsRecording(false)
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    setIsTranscribing(true)
    try {
      const text = await OnDeviceSpeech.finish()
      if (text) onTranscribed(text)
    } catch (err) {
      logError("Failed to transcribe on-device", err)
      Alert.alert("Transcription Error", "Could not process speech on this device.")
    } finally {
      onDeviceRef.current = false
      setIsTranscribing(false)
    }
  }

  const stopServerRecording = async () => {
    if (!recording) return
    setIsRecording(false)
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

    try {
      await recording.stopAndUnloadAsync()
      const uri = recording.getURI()
      if (!uri) return

      setIsTranscribing(true)
      const base64Audio = await readAudioAsBase64(uri)

      const response = await transcribeAudio(base64Audio, "audio/m4a")
      if (response && response.text) {
        onTranscribed(response.text)
      }
      setRecording(null)
    } catch (err) {
      logError("Failed to transcribe", err)
      Alert.alert("Transcription Error", "Could not process audio.")
    } finally {
      setIsTranscribing(false)
    }
  }

  const stopRecording = async () => {
    if (onDeviceRef.current) {
      await stopOnDevice()
      return
    }
    await stopServerRecording()
  }

  return { isRecording, isTranscribing, startRecording, stopRecording }
}
