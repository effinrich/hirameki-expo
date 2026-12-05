import React, { useCallback, useEffect, useRef, useState } from "react"

import { SIGN_IN_TO_USE_AI } from "../../../shared/consts/ai"
import { useAudioRecorder } from "../../../shared/hooks/use-audio-recorder"
import { hasEnoughDumpText } from "../../../shared/utils/dump-text"
import { SpoonCount } from "../../../shared/utils/spoons"

import { ALL_AREAS } from "./consts"
import { BrainDumpInputProps, BrainDumpTemplate } from "./types"
import { buildUntanglePayload, hasOpenDialog, isEditableTarget, matchDumpShortcut } from "./utils"

export function useBrainDump({
  onUntangle,
  isLoading,
  canUseAi,
  composerVisible = true,
}: BrainDumpInputProps) {
  const [text, setText] = useState("")
  const [spoonsPreference, setSpoonsPreference] = useState<SpoonCount>(2)
  const [activeTemplate, setActiveTemplate] = useState<string | null>(null)
  const [selectedFocusCategory, setSelectedFocusCategory] = useState<string>(ALL_AREAS)
  const [audioError, setAudioError] = useState<string | null>(null)

  // Gemini 3.5 Transcribe Audio Recorder Hook
  const recorder = useAudioRecorder({
    onTranscription: (transcribedText) => {
      setText((prev) => (prev ? `${prev} ${transcribedText}` : transcribedText))
      setAudioError(null)
    },
    onError: (err) => {
      setAudioError(err)
    },
  })

  const cancelRecording = recorder.cancelRecording
  useEffect(() => {
    if (!composerVisible) cancelRecording()
  }, [composerVisible, cancelRecording])

  const applyTemplate = (tpl: BrainDumpTemplate) => {
    setActiveTemplate(tpl.id)
    setText(tpl.prompt)
  }

  const editText = (value: string) => {
    setText(value)
    setActiveTemplate(null)
  }

  const clearText = () => editText("")

  const startVoice = () => {
    if (!canUseAi) {
      setAudioError(SIGN_IN_TO_USE_AI)
      return
    }
    void recorder.startRecording()
  }

  const submitDump = useCallback(() => {
    if (!hasEnoughDumpText(text) || isLoading) return
    void onUntangle(buildUntanglePayload(text, selectedFocusCategory), String(spoonsPreference))
  }, [isLoading, onUntangle, selectedFocusCategory, spoonsPreference, text])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    submitDump()
  }

  return {
    text,
    editText,
    clearText,
    spoonsPreference,
    setSpoonsPreference,
    activeTemplate,
    applyTemplate,
    selectedFocusCategory,
    setSelectedFocusCategory,
    audioError,
    recorder: { ...recorder, startRecording: startVoice },
    handleSubmit,
    submitDump,
  }
}

export function useBrainDumpShortcuts({
  textareaRef,
  onSubmit,
  enabled = true,
}: {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
  onSubmit: () => void
  enabled?: boolean
}) {
  const onSubmitRef = useRef(onSubmit)
  useEffect(() => {
    onSubmitRef.current = onSubmit
  }, [onSubmit])

  useEffect(() => {
    if (!enabled) return

    const onKeyDown = (event: KeyboardEvent) => {
      const action = matchDumpShortcut(event, {
        dialogOpen: hasOpenDialog(),
        composerVisible: enabled,
        dumpTarget: textareaRef.current,
      })
      if (!action) return

      switch (action) {
        case "focus":
          event.preventDefault()
          textareaRef.current?.focus()
          return
        case "blur":
          if (document.activeElement !== textareaRef.current) return
          event.preventDefault()
          textareaRef.current?.blur()
          return
        case "submit":
          if (isEditableTarget(event.target) && event.target !== textareaRef.current) return
          event.preventDefault()
          onSubmitRef.current()
          return
        default: {
          const _exhaustive: never = action
          return _exhaustive
        }
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [enabled, textareaRef])
}
