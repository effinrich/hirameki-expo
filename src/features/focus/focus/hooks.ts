import React, { useEffect, useRef, useState } from "react"
import confetti from "canvas-confetti"

import { ambientEngine } from "../../../services/ambient"
import { soundService } from "../../../services/sound"
import { celebrateIfAllowed } from "../../../shared/utils/celebrate"
import { clampFocusSeconds } from "../../../shared/utils/focus-minutes"
import { AmbientSoundType, MicroTask } from "../../../types"

import { FOCUS_COMPLETE_CONFETTI } from "./consts"
import { getTaskFocusSeconds } from "./utils"

interface FocusSessionOptions {
  task: MicroTask
  isOpen: boolean
  onCompleteTask: (taskId: string) => void
  onClose: () => void
}

// Cocoon until an explicit Start; `hasStarted` (not `isRunning`) keeps the cockpit open while paused.
function useFocusTimer(isOpen: boolean) {
  const defaultSeconds = getTaskFocusSeconds()
  const [sessionOpen, setSessionOpen] = useState(isOpen)
  const [secondsRemaining, setSecondsRemaining] = useState(defaultSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)

  if (sessionOpen !== isOpen) {
    setSessionOpen(isOpen)
    setIsRunning(false)
    if (isOpen) {
      setSecondsRemaining(defaultSeconds)
      setHasStarted(false)
    }
  }

  if (isRunning && secondsRemaining === 0) {
    setIsRunning(false)
  }

  useEffect(() => {
    if (!isRunning || secondsRemaining <= 0) return undefined
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(interval)
  }, [isRunning, secondsRemaining])

  useEffect(() => {
    if (secondsRemaining !== 0) return
    soundService.playCompletionChime()
  }, [secondsRemaining])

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
    addMinutes: (mins: number) =>
      setSecondsRemaining((prev) => clampFocusSeconds(prev + mins * 60)),
    resetTimer,
  }
}

function useAmbientSound(isOpen: boolean) {
  const [ambientSound, setAmbientSound] = useState<AmbientSoundType>("none")
  const [volume, setVolume] = useState(0.4)

  const [sessionOpen, setSessionOpen] = useState(isOpen)
  if (sessionOpen !== isOpen) {
    setSessionOpen(isOpen)
    if (!isOpen) setAmbientSound("none")
  }

  useEffect(() => {
    if (!isOpen) ambientEngine.stop()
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
  const timer = useFocusTimer(isOpen)
  const ambient = useAmbientSound(isOpen)

  const claim = () => {
    timer.setIsRunning(false)
    soundService.playCompletionChime()
    void celebrateIfAllowed(() => confetti(FOCUS_COMPLETE_CONFETTI))
    ambientEngine.stop()
    onCompleteTask(task.id)
    onClose()
  }

  const leave = () => {
    ambientEngine.stop()
    onClose()
  }

  return {
    ...timer,
    ...ambient,
    claim,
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
