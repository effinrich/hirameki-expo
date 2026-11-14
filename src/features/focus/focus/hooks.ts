import confetti from "canvas-confetti"
import React, { useEffect, useRef, useState } from "react"

import { ambientEngine } from "../../../services/ambient"
import { soundService } from "../../../services/sound"
import { AmbientSoundType, MicroTask } from "../../../types"
import { useClaimUndo } from "../use-claim-undo"
import { FOCUS_COMPLETE_CONFETTI } from "./consts"
import { getTaskFocusSeconds } from "./utils"

interface FocusSessionOptions {
  task: MicroTask
  isOpen: boolean
  onCompleteTask: (taskId: string) => void
  onClose: () => void
}

// Cocoon until an explicit Start; `hasStarted` (not `isRunning`) keeps the cockpit open while paused.
function useFocusTimer(task: MicroTask, isOpen: boolean) {
  const defaultSeconds = getTaskFocusSeconds(task)
  const [secondsRemaining, setSecondsRemaining] = useState(defaultSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)

  useEffect(() => {
    setIsRunning(false)
    if (isOpen) {
      setSecondsRemaining(defaultSeconds)
      setHasStarted(false)
    }
  }, [isOpen, defaultSeconds])

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined
    if (isRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1)
      }, 1000)
    } else if (secondsRemaining === 0 && isRunning) {
      setIsRunning(false)
      soundService.playCompletionChime()
    }
    return () => clearInterval(interval)
  }, [isRunning, secondsRemaining])

  const start = () => {
    setHasStarted(true)
    setIsRunning(true)
    soundService.playFocusStart()
  }

  const resetTimer = () => {
    setIsRunning(false)
    setSecondsRemaining(defaultSeconds)
  }

  return {
    sprintMinutes: Math.round(defaultSeconds / 60),
    secondsRemaining,
    isRunning,
    setIsRunning,
    hasStarted,
    start,
    toggleRunning: () => setIsRunning((prev) => !prev),
    addMinutes: (mins: number) => setSecondsRemaining((prev) => prev + mins * 60),
    resetTimer,
  }
}

function useAmbientSound(isOpen: boolean) {
  const [ambientSound, setAmbientSound] = useState<AmbientSoundType>("none")
  const [volume, setVolume] = useState(0.4)

  useEffect(() => {
    if (!isOpen) {
      ambientEngine.stop()
      setAmbientSound("none")
    }
    return () => ambientEngine.stop()
  }, [isOpen])

  const changeAmbientSound = (type: AmbientSoundType) => {
    setAmbientSound(type)
    ambientEngine.play(type)
  }

  const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value)
    setVolume(val)
    ambientEngine.setVolume(val)
  }

  return { ambientSound, changeAmbientSound, volume, changeVolume }
}

export function useFocusSession({ task, isOpen, onCompleteTask, onClose }: FocusSessionOptions) {
  const timer = useFocusTimer(task, isOpen)
  const ambient = useAmbientSound(isOpen)
  const resumeAfterUndoRef = useRef(false)

  const claimUndo = useClaimUndo(() => {
    ambientEngine.stop()
    onCompleteTask(task.id)
    onClose()
  })

  const claim = () => {
    resumeAfterUndoRef.current = timer.isRunning
    timer.setIsRunning(false)
    soundService.playCompletionChime()
    void confetti(FOCUS_COMPLETE_CONFETTI)
    claimUndo.claim()
  }

  const undoClaim = () => {
    claimUndo.undo()
    if (resumeAfterUndoRef.current) timer.setIsRunning(true)
  }

  // Leave never surprise-saves a pending win (same ADHD forgiveness rule as native).
  const leave = () => {
    if (claimUndo.isPending) claimUndo.undo()
    ambientEngine.stop()
    onClose()
  }

  return {
    ...timer,
    ...ambient,
    isClaimPending: claimUndo.isPending,
    claim,
    undoClaim,
    leave,
  }
}

export function useParkingThought(onAddParkingLotItem: (text: string) => void) {
  const [parkingThought, setParkingThought] = useState("")
  const [isParkingLotOpen, setIsParkingLotOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isParkingLotOpen) inputRef.current?.focus()
  }, [isParkingLotOpen])

  const handleAddThought = (e: React.FormEvent) => {
    e.preventDefault()
    if (!parkingThought.trim()) return
    onAddParkingLotItem(parkingThought.trim())
    setParkingThought("")
    soundService.playTick()
  }

  return {
    parkingThought,
    setParkingThought,
    handleAddThought,
    isParkingLotOpen,
    toggleParkingLot: () => setIsParkingLotOpen((prev) => !prev),
    inputRef,
  }
}
