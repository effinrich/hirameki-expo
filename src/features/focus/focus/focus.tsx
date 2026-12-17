import React, { useId } from "react"

import { SHEET_FOOTER } from "../../../shared/consts/chrome"
import { useFocusDialog } from "../use-focus-dialog"

import { useFocusSession, useParkingThought } from "./hooks"
import { FocusAmbientBar } from "./partials/focus-ambient-bar"
import { FocusFinish } from "./partials/focus-finish"
import { FocusParkingLot } from "./partials/focus-parking-lot"
import { FocusStartCue } from "./partials/focus-start-cue"
import { FocusTaskSpark } from "./partials/focus-task-spark"
import { FocusTimer } from "./partials/focus-timer"
import { FocusTopBar } from "./partials/focus-top-bar"
import { FocusProps } from "./types"

export const Focus: React.FC<FocusProps> = ({
  task,
  isOpen,
  onClose,
  onCompleteTask,
  parkingLot,
  parkingLotError,
  onAddParkingLotItem,
  onDeleteParkingLotItem,
  notice,
}) => {
  const session = useFocusSession({ task, isOpen, onCompleteTask, onClose })
  const lot = useParkingThought(onAddParkingLotItem)
  const dialogRef = useFocusDialog({
    isOpen,
    onEscape: session.leave,
    initialFocusKey: `${session.hasStarted}`,
  })
  const titleId = useId()
  const sparkId = useId()
  const parkingLotId = useId()

  if (!isOpen) return null

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={sparkId}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[calc(100dvh-2rem)] p-0 overflow-hidden bg-neutral-900 text-neutral-100 border border-neutral-800 rounded-2xl shadow-2xl backdrop:bg-neutral-950/95 backdrop:backdrop-blur-md"
    >
      <div className="max-h-[calc(100dvh-2rem)] flex flex-col">
        {/* Pinned header: the spark stays visible while the body (and parking lot) scrolls */}
        <div className="shrink-0 px-5 pt-5 md:px-8 md:pt-7">
          <FocusTopBar
            showParkingLot={lot.isParkingLotOpen}
            parkingLotCount={parkingLot.length}
            parkingLotId={parkingLotId}
            onToggleParkingLot={lot.toggleParkingLot}
            onLeave={session.leave}
          />
          <FocusTaskSpark
            task={task}
            compact={session.hasStarted}
            titleId={titleId}
            sparkId={sparkId}
          />
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-5 md:px-8 md:pb-8 flex flex-col items-center text-center">
          {session.hasStarted ? (
            <>
              <FocusTimer
                secondsRemaining={session.secondsRemaining}
                isRunning={session.isRunning}
                onToggleRunning={session.toggleRunning}
                onAddMinutes={session.addMinutes}
                onReset={session.resetTimer}
              />
              <FocusAmbientBar
                ambientSound={session.ambientSound}
                volume={session.volume}
                onChangeSound={session.changeAmbientSound}
                onChangeVolume={session.changeVolume}
              />
            </>
          ) : null}

          <FocusFinish quiet={!session.hasStarted} onClaim={session.claim} />

          {lot.isParkingLotOpen && (
            <FocusParkingLot
              id={parkingLotId}
              inputRef={lot.inputRef}
              parkingLot={parkingLot}
              error={parkingLotError}
              parkingThought={lot.parkingThought}
              onChangeThought={lot.setParkingThought}
              onAddThought={lot.handleAddThought}
              onDeleteItem={onDeleteParkingLotItem}
            />
          )}
        </div>

        {!session.hasStarted ? (
          <div className={SHEET_FOOTER}>
            <FocusStartCue sprintMinutes={session.sprintMinutes} onStart={session.start} />
          </div>
        ) : null}
        {notice}
      </div>
    </dialog>
  )
}
