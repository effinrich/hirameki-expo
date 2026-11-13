import React from "react"

import { TaskList } from "../../features/tasks/task-list/task-list"
import { TaskListProps } from "../../features/tasks/task-list/types"
import { ErrorBoundary } from "../../shared/ui/error-boundary/error-boundary"

export const AppPlanSection: React.FC<TaskListProps> = (props) => {
  return (
    <section id="tasks-section" className="space-y-4">
      <ErrorBoundary>
        <TaskList {...props} />
      </ErrorBoundary>
    </section>
  )
}
