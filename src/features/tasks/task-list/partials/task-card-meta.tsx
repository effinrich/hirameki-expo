import React from "react"

import { priorityStyles } from "../consts"

import { SpoonCount } from "../../../../shared/utils/spoons"
import { MicroTask } from "../../../../types"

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
  const parts = [
    <TaskCardCategoryMenu
      key="category"
      task={task}
      isOpen={isCategoryMenuOpen}
      onToggle={onToggleCategoryMenu}
      onSelectCategory={onSelectCategory}
    />,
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
    <TaskCardSpoons
      key="spoons"
      value={task.spoons}
      energyLevel={task.energyLevel}
      onChange={onSetSpoons}
    />,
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
