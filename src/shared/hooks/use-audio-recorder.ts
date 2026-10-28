import { useCallback, useEffect, useRef, useState } from "react"
import { useAudioRecorder as useExpoAudioRecorder, useAudioRecorderState } from "expo-audio"
import { apiTranscribeAudio } from "../../services/api"
import {
  RECORDING_PRESET,
  recordingErrorMessage,
  releaseRecorder,
  startRecorder,
  stopRecorder,
} from "../../../utils/audio"

interface UseAudioRecorderOptions {
  onTranscription: (text: string) => void
  onError?: (err: string) => void
}

export function useAudioRecorder({ onTranscription, onError }: UseAudioRecorderOptions) {
  const recorder = useExpoAudioRecorder(RECORDING_PRESET)
  const recorderState = useAudioRecorderState(recorder, 250)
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
    } catch (err) {
      setIsRecording(false)
      try {
        await releaseRecorder(recorder)
      } catch {
        // already released
      }
      onError?.(recordingErrorMessage(err, "Could not access microphone"))
    } finally {
      busyRef.current = false
    }
  }, [isRecording, isTranscribing, onError, recorder])

  const stopRecording = useCallback(async () => {
    if ((!isRecording && !recorder.isRecording) || busyRef.current) return
    busyRef.current = true
    setIsRecording(false)
    try {
      const payload = await stopRecorder(recorder)
      setIsTranscribing(true)
      const data = await apiTranscribeAudio(payload.base64, payload.mimeType)
      if (data.text) onTranscription(data.text)
      else onError?.("Nothing to transcribe. Try speaking a bit longer.")
    } catch (err) {
      onError?.(recordingErrorMessage(err, "Could not process audio."))
    } finally {
      setIsTranscribing(false)
      busyRef.current = false
    }
  }, [isRecording, onError, onTranscription, recorder])

  return {
    isRecording,
    isTranscribing,
    recordingSeconds: Math.floor(recorderState.durationMillis / 1000),
    startRecording,
    stopRecording,
  }
}
