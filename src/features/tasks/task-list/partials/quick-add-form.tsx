import React from "react"

import { CONTROL, EMPHASIS_LABEL, PRIMARY_BUTTON } from "../../../../shared/consts/chrome"
import { matchLiteral } from "../../../../shared/utils/unknown"
import { PRIORITY_LEVELS } from "../consts"
import { QuickAddFormState } from "../hooks"

import { matchLiteral } from "../../../../shared/utils/unknown"

import { TaskCardSpoons } from "./task-card-spoons"

interface QuickAddFormProps {
  form: QuickAddFormState
  categoryNames: string[]
  onCancel: () => void
}

export const QuickAddForm: React.FC<QuickAddFormProps> = ({ form, categoryNames, onCancel }) => {
  return (
    <form
      onSubmit={form.handleCreateTask}
      className="p-4 bg-neutral-900/90 border border-emphasis-border rounded-xl space-y-3"
    >
      <div className={`text-xs font-semibold ${EMPHASIS_LABEL}`}>Add a step</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="quick-add-title" className="text-micro text-neutral-400 block mb-1">
            Step title
          </label>
          <input
            id="quick-add-title"
            type="text"
            value={form.newTitle}
            onChange={(e) => form.setNewTitle(e.target.value)}
            placeholder="e.g. Call pharmacy for refill"
            required
            className={`w-full ${CONTROL}`}
          />
        </div>
        <div>
          <label htmlFor="quick-add-first-step" className="text-micro text-neutral-400 block mb-1">
            First physical action (the spark)
          </label>
          <input
            id="quick-add-first-step"
            type="text"
            value={form.newFirstStep}
            onChange={(e) => form.setNewFirstStep(e.target.value)}
            placeholder="e.g. Tap green phone icon and dial 1-800..."
            className={`w-full ${CONTROL}`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <div className="flex items-center gap-2">
          <label htmlFor="quick-add-category" className="text-micro text-neutral-400">
            Category
          </label>
          <select
            id="quick-add-category"
            value={form.newCategory}
            onChange={(e) => form.setNewCategory(e.target.value)}
            className={CONTROL}
          >
            {categoryNames.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="quick-add-priority" className="text-micro text-neutral-400">
            Priority
          </label>
          <select
            id="quick-add-priority"
            value={form.newPriority}
            onChange={(e) => {
              const next = matchLiteral(e.target.value, PRIORITY_LEVELS)
              if (next) form.setNewPriority(next)
            }}
            className={CONTROL}
          >
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span id="quick-add-spoons" className="text-micro text-neutral-400">
            Spoons
          </span>
          <TaskCardSpoons value={form.newSpoons} onChange={form.setNewSpoons} />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-11 px-3 text-sm text-neutral-400 hover:text-neutral-200"
          >
            Cancel
          </button>
          <button type="submit" className={`px-4 ${PRIMARY_BUTTON}`}>
            Save step
          </button>
        </div>
      </div>
    </form>
  )
}
