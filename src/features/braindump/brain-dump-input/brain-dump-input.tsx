import React, { useEffect, useRef, useState } from "react"

import { useBrainDump, useBrainDumpShortcuts } from "./hooks"
import { BrainDumpAreaFilter } from "./partials/brain-dump-area-filter"
import { BrainDumpAudioStatus } from "./partials/brain-dump-audio-status"
import { BrainDumpEnergyControl } from "./partials/brain-dump-energy-control"
import { BrainDumpFooter } from "./partials/brain-dump-footer"
import { BrainDumpHeader } from "./partials/brain-dump-header"
import { BrainDumpSparks } from "./partials/brain-dump-sparks"
import { BrainDumpVoiceButton } from "./partials/brain-dump-voice-button"
import { BrainDumpInputProps } from "./types"
import { countWords } from "./utils"

export const BrainDumpInput: React.FC<BrainDumpInputProps> = ({
  onUntangle,
  isLoading,
  canUseAi,
  composerVisible = true,
}) => {
  const dump = useBrainDump({ onUntangle, isLoading, canUseAi })
  const {
    isRecording,
    isTranscribing,
    recordingSeconds,
    startRecording,
    stopRecording,
    cancelRecording,
  } = dump.recorder
  const [isFocused, setIsFocused] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  useBrainDumpShortcuts({
    textareaRef,
    onSubmit: dump.submitDump,
    enabled: composerVisible,
  })

  useEffect(() => {
    if (!composerVisible) cancelRecording()
  }, [composerVisible, cancelRecording])

  // Collapsed to a single row until someone actually wants it. That keeps the
  // composer above the list, so an untangle result lands below where the eye
  // already is, without the composer eating the whole first screen.
  const expanded = isFocused || !!dump.text.trim()

  // Blur bubbles from every child, so only collapse when focus has left the
  // composer entirely, not when it moves to one of the controls.
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const related = event.relatedTarget
    if (!(related instanceof Node) || !event.currentTarget.contains(related)) setIsFocused(false)
  }

  return (
    <div className="w-full" onFocus={() => setIsFocused(true)} onBlur={handleBlur}>
      <BrainDumpHeader />

      <form onSubmit={dump.handleSubmit} className="mt-4">
        <div className="relative rounded-md border border-neutral-800 bg-neutral-950 focus-within:border-neutral-600 transition-colors">
          <textarea
            ref={textareaRef}
            id="brain-dump-input"
            value={dump.text}
            onChange={(e) => dump.editText(e.target.value)}
            aria-label="Brain dump"
            aria-keyshortcuts="Control+K Meta+K Control+Enter Meta+Enter / Escape"
            placeholder="Whatever is in your head, in any order."
            rows={expanded ? 4 : 1}
            className={`w-full bg-transparent p-4 pr-16 text-base text-neutral-200 placeholder-neutral-500 leading-relaxed ${
              expanded ? "min-h-[110px] resize-y" : "min-h-11"
            }`}
          />
          <BrainDumpVoiceButton
            isRecording={isRecording}
            isTranscribing={isTranscribing}
            recordingSeconds={recordingSeconds}
            onStart={startRecording}
            onStop={stopRecording}
          />
        </div>

        {expanded && (
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <BrainDumpEnergyControl
              energyPreference={dump.energyPreference}
              onChange={dump.setEnergyPreference}
            />
            <BrainDumpAreaFilter
              selectedFocusCategory={dump.selectedFocusCategory}
              onSelectCategory={dump.setSelectedFocusCategory}
              hasText={!!dump.text}
              onClear={dump.clearText}
            />
            <BrainDumpSparks
              activeTemplate={dump.activeTemplate}
              onApplyTemplate={dump.applyTemplate}
            />
          </div>
        )}

        <BrainDumpAudioStatus
          isRecording={isRecording}
          isTranscribing={isTranscribing}
          recordingSeconds={recordingSeconds}
          audioError={dump.audioError}
          onStop={stopRecording}
        />

        <BrainDumpFooter
          wordCount={countWords(dump.text)}
          isRecording={isRecording}
          isLoading={isLoading}
          canSubmit={!!dump.text.trim() && !isLoading}
          canUseAi={canUseAi}
        />
      </form>
    </div>
  )
}
