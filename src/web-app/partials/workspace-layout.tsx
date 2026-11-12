import React from "react"

import { SHELL_WIDTH_CLASS } from "../consts"

interface WorkspaceLayoutProps {
  twoPane: boolean
  dumpVisible: boolean
  status: React.ReactNode
  dump: React.ReactNode
  summary: React.ReactNode
  plan: React.ReactNode
  momentum: React.ReactNode
}

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  twoPane,
  dumpVisible,
  status,
  dump,
  summary,
  plan,
  momentum,
}) => {
  // One tree for every view. Branching on twoPane remounted the composer when
  // switching Workspace ↔ Brain Dump and silently dropped the unsaved dump.
  const panesClass = twoPane
    ? "flex flex-col gap-9 lg:grid lg:grid-cols-2 lg:gap-9 lg:items-start"
    : "max-w-3xl mx-auto flex flex-col gap-9"
  let dumpClass = "hidden"
  if (dumpVisible) {
    dumpClass = twoPane ? "min-w-0 lg:sticky lg:top-28 lg:self-start" : "min-w-0"
  }
  const planClass = twoPane ? "contents lg:block lg:space-y-9 lg:min-w-0" : "min-w-0"
  const hasPlanPane = summary != null || plan != null

  return (
    <main className={`flex-1 py-9 space-y-9 ${SHELL_WIDTH_CLASS}`}>
      {status}

      <div className={panesClass}>
        <div className={dumpClass}>{dump}</div>
        {hasPlanPane ? (
          <div className={planClass}>
            {summary}
            {plan}
          </div>
        ) : null}
      </div>

      {momentum}
    </main>
  )
}
