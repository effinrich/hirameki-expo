import React from "react"

import { SHELL_WIDTH_CLASS } from "../consts"

interface WorkspaceLayoutProps {
  twoPane: boolean
  status: React.ReactNode
  dump: React.ReactNode
  summary: React.ReactNode
  plan: React.ReactNode
  momentum: React.ReactNode
}

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  twoPane,
  status,
  dump,
  summary,
  plan,
  momentum,
}) => {
  return (
    <main className={`flex-1 py-9 space-y-9 ${SHELL_WIDTH_CLASS}`}>
      {status}

      {twoPane ? (
        <div className="flex flex-col gap-9 lg:grid lg:grid-cols-2 lg:gap-9 lg:items-start">
          <div className="space-y-9 min-w-0 lg:sticky lg:top-28 lg:self-start">{dump}</div>
          <div className="contents lg:block lg:space-y-9 lg:min-w-0">
            {summary}
            {plan}
          </div>
        </div>
      ) : (
        <div className="max-w-3xl space-y-9">
          {dump}
          {summary}
          {plan}
        </div>
      )}

      {momentum}
    </main>
  )
}
