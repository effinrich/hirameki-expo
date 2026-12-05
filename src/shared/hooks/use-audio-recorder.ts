import { useCallback, useRef, useState } from "react"

import { logError } from "../utils/logger"

import { apiTranscribeAudio } from "../../services/api"

interface UseAudioRecorderOptions {
  onTranscription: (text: string) => void
  onError?: (err: string) => void
}

export function useAudioRecorder({ onTranscription, onError }: UseAudioRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const generationRef = useRef(0)

  const clearTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current)
      timerIntervalRef.current = null
    }
  }, [])

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }, [])

  const startRecording = useCallback(async () => {
    const generation = generationRef.current
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Microphone access is not supported in this browser.")
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (generationRef.current !== generation) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      streamRef.current = stream
      audioChunksRef.current = []

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : ""

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop())
        if (streamRef.current === stream) streamRef.current = null
        if (generationRef.current !== generation) return

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || "audio/webm",
        })
        if (audioBlob.size === 0) return

        setIsTranscribing(true)
        try {
          const reader = new FileReader()
          reader.readAsDataURL(audioBlob)
          reader.onloadend = async () => {
            try {
              if (generationRef.current !== generation) return
              const base64Audio = reader.result
              if (typeof base64Audio !== "string") return
              const data = await apiTranscribeAudio(base64Audio, audioBlob.type || "audio/webm")
              if (generationRef.current !== generation) return
              if (data.text) onTranscription(data.text)
            } catch (err) {
              if (generationRef.current !== generation) return
              logError("Transcription error:", err)
              if (onError) onError((err instanceof Error && err.message) || "Transcription failed")
            } finally {
              if (generationRef.current === generation) setIsTranscribing(false)
            }
          }
        } catch (err) {
          setIsTranscribing(false)
          if (onError) onError((err instanceof Error && err.message) || "Error processing audio")
        }
      }

      mediaRecorder.start(250)
      mediaRecorderRef.current = mediaRecorder
      setIsRecording(true)
      setRecordingSeconds(0)
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1)
      }, 1000)
    } catch (err) {
      if (generationRef.current !== generation) return
      logError("Microphone error:", err)
      setIsRecording(false)
      if (onError) onError((err instanceof Error && err.message) || "Could not access microphone")
    }
  }, [onTranscription, onError])

  const stopRecording = useCallback(() => {
    clearTimer()
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop()
    }
    setIsRecording(false)
  }, [clearTimer])

  const cancelRecording = useCallback(() => {
    generationRef.current += 1
    clearTimer()
    const recorder = mediaRecorderRef.current
    if (recorder) {
      recorder.ondataavailable = null
      recorder.onstop = null
      if (recorder.state !== "inactive") recorder.stop()
      mediaRecorderRef.current = null
    }
    audioChunksRef.current = []
    stopTracks()
    setIsRecording(false)
    setIsTranscribing(false)
  }, [clearTimer, stopTracks])

  return {
    isRecording,
    isTranscribing,
    recordingSeconds,
    startRecording,
    stopRecording,
    cancelRecording,
  }
}
