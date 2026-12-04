import React from "react"

import { MicroTask } from "../../../../types"
import { energyColors, priorityStyles } from "../consts"
import { TaskCardCategoryMenu } from "./task-card-category-menu"

interface TaskCardMetaProps {
  task: MicroTask
  isCategoryMenuOpen: boolean
  onToggleCategoryMenu: () => void
  onSelectCategory: (categoryName: string) => void
  onTogglePriority: () => void
}

export const TaskCardMeta: React.FC<TaskCardMetaProps> = ({
  task,
  isCategoryMenuOpen,
  onToggleCategoryMenu,
  onSelectCategory,
  onTogglePriority,
}) => {
  const currentPriority = task.priority || "medium"
  const category = task.category?.trim()
  const parts = [
    category ? (
      <TaskCardCategoryMenu
        key="category"
        task={task}
        isOpen={isCategoryMenuOpen}
        onToggle={onToggleCategoryMenu}
        onSelectCategory={onSelectCategory}
      />
    ) : null,
    !task.completed ? (
      <button
        key="priority"
        type="button"
        onClick={onTogglePriority}
        className={`hover:underline transition-colors ${priorityStyles[currentPriority].text}`}
      >
        {priorityStyles[currentPriority].label}
      </button>
    ) : null,
    <span key="energy" className={`capitalize ${energyColors[task.energyLevel]}`}>
      {task.energyLevel} energy
    </span>,
  ].filter((part) => part != null)

  return (
    <div className="flex flex-wrap items-center gap-x-2 text-sm text-neutral-500">
      {parts.map((part, index) => (
        <React.Fragment key={index}>
          {index > 0 ? (
            <span aria-hidden="true" className="text-neutral-700">
              {" · "}
            </span>
          ) : null}
          {part}
        </React.Fragment>
      ))}
    </div>
  )
}
