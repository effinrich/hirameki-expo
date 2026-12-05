import React from "react"
import { ArrowRight, Check, Loader2, X } from "lucide-react"

import { SIGN_IN_TO_USE_AI } from "../../../shared/consts/ai"
import { DIALOG_CLOSE, PRIMARY_BUTTON, SHEET_FOOTER } from "../../../shared/consts/chrome"
import { useModalDialog } from "../../../shared/hooks/use-modal-dialog"

import { MOOD_OPTIONS } from "./consts"
import { useUnstickMeModal } from "./hooks"
import { UnstickMoodList } from "./partials/unstick-mood-list"
import { UnstickPickResult } from "./partials/unstick-pick-result"
import { UnstickMeModalProps } from "./types"

export const UnstickMeModal: React.FC<UnstickMeModalProps> = ({
  isOpen,
  onClose,
  tasks,
  onStartFocus,
  canUseAi,
}) => {
  const dialogRef = useModalDialog<HTMLDialogElement>(isOpen)
  const modal = useUnstickMeModal({ isOpen, onClose, tasks, onStartFocus, canUseAi })

  if (!isOpen) return null

  const empty = modal.incompleteTasks.length === 0
  const picking = !empty && !modal.result
  const showingResult = !empty && Boolean(modal.result)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="unstick-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-neutral-950/95 p-4 text-neutral-100 open:flex"
    >
      <div className="relative w-full max-w-lg max-h-[85vh] flex flex-col rounded-lg border border-neutral-800 bg-neutral-900">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4">
          <h2 id="unstick-dialog-title" className="text-lg text-neutral-100">
            Let Hira pick
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close unstick assistant"
            className={`${DIALOG_CLOSE} -mt-2 -mr-2`}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-4">
          {empty ? (
            <div className="py-8 text-center">
              <p className="text-base text-neutral-200">Nothing left to pick from</p>
              <p className="mt-2 text-sm text-neutral-500">
                Every step is done. Add a brain dump, or take the rest.
              </p>
            </div>
          ) : null}
          {picking ? (
            <div className="space-y-4">
              <p className="text-sm text-neutral-400">
                Picking a step is hard. Say how your brain feels and this picks the lightest way in.
              </p>
              <UnstickMoodList mood={modal.mood} onSelect={modal.setMood} />
              {!canUseAi && (
                <output className="block text-sm text-neutral-300">{SIGN_IN_TO_USE_AI}</output>
              )}
              {modal.error && (
                <div
                  role="alert"
                  className="rounded-md border border-rose-500/40 bg-rose-950/40 p-3"
                >
                  <p className="text-sm text-rose-300">{modal.error}</p>
                  <button
                    type="button"
                    onClick={() => void modal.diagnose()}
                    disabled={modal.loading}
                    className="mt-2 min-h-11 text-sm text-rose-300 underline underline-offset-2 hover:text-rose-200"
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>
          ) : null}
          {showingResult && modal.result ? (
            <UnstickPickResult
              taskTitle={modal.chosenTask?.title ?? "Pick any small step"}
              result={modal.result}
            />
          ) : null}
        </div>

        {empty ? (
          <div className={SHEET_FOOTER}>
            <button type="button" onClick={onClose} className={`w-full ${PRIMARY_BUTTON}`}>
              Close
            </button>
          </div>
        ) : null}

        {picking ? (
          <div className={SHEET_FOOTER}>
            <button
              type="button"
              onClick={() => void modal.diagnose()}
              disabled={modal.loading || !canUseAi}
              className={`w-full ${PRIMARY_BUTTON}`}
            >
              {modal.loading && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
              <span>Pick one for me</span>
            </button>
          </div>
        ) : null}

        {showingResult ? (
          <div className={`${SHEET_FOOTER} flex gap-2`}>
            <button
              type="button"
              onClick={() => modal.setResult(null)}
              className="min-h-11 px-4 rounded-md border border-neutral-800 text-sm text-neutral-300 hover:text-neutral-100 transition-colors"
            >
              Pick again
            </button>
            <button
              type="button"
              onClick={modal.acceptSpark}
              className={`flex-1 ${PRIMARY_BUTTON}`}
            >
              <span>Start this step</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </dialog>
  )
}
