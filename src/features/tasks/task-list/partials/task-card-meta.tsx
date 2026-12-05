import React from "react"

import { SpoonCount } from "../../../../shared/utils/spoons"
import { MicroTask } from "../../../../types"
import { priorityStyles } from "../consts"
import { TaskCardCategoryMenu } from "./task-card-category-menu"
import { TaskCardSpoons } from "./task-card-spoons"

interface TaskCardMetaProps {
  task: MicroTask
  isCategoryMenuOpen: boolean
  onToggleCategoryMenu: () => void
  onSelectCategory: (categoryName: string) => void
  onTogglePriority: () => void
  onSetSpoons: (spoons: SpoonCount) => void
}

export const TaskCardMeta: React.FC<TaskCardMetaProps> = ({
  task,
  isCategoryMenuOpen,
  onToggleCategoryMenu,
  onSelectCategory,
  onTogglePriority,
  onSetSpoons,
}) => {
  const currentPriority = task.priority || "medium"
  const dot = (
    <span aria-hidden="true" className="text-neutral-700">
      {" · "}
    </span>
  )

  return (
    <div className="flex flex-wrap items-center gap-x-2 text-sm text-neutral-500">
      <TaskCardCategoryMenu
        task={task}
        isOpen={isCategoryMenuOpen}
        onToggle={onToggleCategoryMenu}
        onSelectCategory={onSelectCategory}
      />

      {!task.completed && (
        <>
          {dot}
          <button
            type="button"
            onClick={onTogglePriority}
            className={`hover:underline transition-colors ${priorityStyles[currentPriority].text}`}
          >
            {priorityStyles[currentPriority].label}
          </button>
        </>
      )}

      {dot}
      <TaskCardSpoons value={task.spoons} energyLevel={task.energyLevel} onChange={onSetSpoons} />
    </div>
  )
}
