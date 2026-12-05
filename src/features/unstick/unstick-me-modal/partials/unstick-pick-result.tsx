import React from "react"

import { EMPHASIS_CARD, EMPHASIS_LABEL } from "../../../../shared/consts/chrome"
import { UnstickResult } from "../../../../types"

interface UnstickPickResultProps {
  taskTitle: string
  result: UnstickResult
}

export const UnstickPickResult: React.FC<UnstickPickResultProps> = ({ taskTitle, result }) => {
  return (
    <div className="space-y-4">
      <div className="rounded-md border border-neutral-800 p-4">
        <p className="text-sm text-neutral-500">Picked for you</p>
        <h3 className="mt-1 text-lg text-neutral-100">{taskTitle}</h3>
        <p className="mt-1 text-sm text-neutral-400">{result.reasoning}</p>
      </div>

      <div className={`rounded-md p-4 ${EMPHASIS_CARD}`}>
        <p className={`text-sm ${EMPHASIS_LABEL}`}>A spark, then you are free</p>
        <p className="mt-1 text-base text-neutral-200">{result.sparkChallenge}</p>
      </div>
    </div>
  )
}
