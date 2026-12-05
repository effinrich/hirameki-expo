import { DEFAULT_CATEGORIES } from "../../../data/categories"
import { NewTaskInput } from "../../../shared/types/task"
import { matchLiteral } from "../../../shared/utils/unknown"
import { EnergyLevel, MicroTask, PriorityLevel } from "../../../types"
import { SORT_OPTIONS, energyValues, priorityValues } from "./consts"
import { FilterTab, SortOption } from "./types"

const SORT_OPTION_IDS: readonly SortOption[] = [
  "energy-asc",
  "energy-desc",
  "priority-desc",
  "newest",
]

export function resolveSortOption(value: unknown): SortOption {
  return matchLiteral(value, SORT_OPTION_IDS) ?? "energy-asc"
}

export function categoryMenuLabel(category: string | undefined): string {
  const trimmed = category?.trim() ?? ""
  return trimmed || "Area"
}

function comparePriorityDesc(a: MicroTask, b: MicroTask): number {
  return priorityValues[b.priority || "medium"] - priorityValues[a.priority || "medium"]
}

function isQuickWin(task: MicroTask): boolean {
  if (task.completed) return false
  if (task.energyLevel !== "low") return false
  return (task.substeps?.length ?? 0) <= 2
}

// Completing a row always persists the toggle. Celebration is best-effort and must
// not skip or delay that write (awaiting confetti used to return before persist).
export function runCompleteTaskRow(options: {
  completed: boolean
  celebrate: () => unknown
  toggle: () => void
}): void {
  if (!options.completed) {
    try {
      void Promise.resolve(options.celebrate()).catch(() => {})
    } catch {
      // Celebration is optional; the write still happens.
    }
  }
  options.toggle()
}

// Available categories from tasks plus defaults
export function getAllCategoryNames(tasks: MicroTask[]): string[] {
  const set = new Set<string>()
  DEFAULT_CATEGORIES.forEach((c) => set.add(c.name))
  tasks.forEach((t) => {
    if (t.category) set.add(t.category)
  })
  return Array.from(set)
}

// Active tasks per category
export function getCategoryCounts(tasks: MicroTask[]): Record<string, number> {
  const counts: Record<string, number> = {}
  tasks.forEach((t) => {
    if (!t.completed) {
      counts[t.category] = (counts[t.category] || 0) + 1
    }
  })
  return counts
}

export function filterTasks(
  tasks: MicroTask[],
  filters: {
    filterTab: FilterTab
    searchQuery: string
    selectedCategory: string
    selectedPriority: string
  },
): MicroTask[] {
  const { filterTab, searchQuery, selectedCategory, selectedPriority } = filters
  return tasks.filter((t) => {
    // Tab filter
    if (filterTab === "quick-wins") {
      if (!isQuickWin(t)) return false
    } else if (filterTab === "low-energy") {
      if (t.energyLevel !== "low" || t.completed) return false
    } else if (filterTab === "high-focus") {
      if (t.energyLevel !== "high" || t.completed) return false
    } else if (filterTab === "completed") {
      if (!t.completed) return false
    }

    // Priority filter
    if (selectedPriority !== "all") {
      const taskPri = t.priority || "medium"
      if (taskPri !== selectedPriority) return false
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchTitle = t.title.toLowerCase().includes(q)
      const matchFirstStep = t.firstPhysicalStep.toLowerCase().includes(q)
      const matchCat = t.category.toLowerCase().includes(q)
      if (!matchTitle && !matchFirstStep && !matchCat) return false
    }

    // Category filter
    if (selectedCategory !== "all") {
      if (t.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false
      }
    }

    return true
  })
}

// Sort by selected mental state / energy order
export function sortTasks(
  filteredTasks: MicroTask[],
  sortBy: string,
  filterTab: FilterTab,
): MicroTask[] {
  const resolved = resolveSortOption(sortBy)
  const result = [...filteredTasks]
  result.sort((a, b) => {
    // Keep incomplete tasks ahead of completed items (unless in 'completed' tab)
    if (filterTab !== "completed" && a.completed !== b.completed) {
      return a.completed ? 1 : -1
    }

    switch (resolved) {
      case "energy-asc": {
        const energy = (energyValues[a.energyLevel] || 2) - (energyValues[b.energyLevel] || 2)
        if (energy !== 0) return energy
        return comparePriorityDesc(a, b)
      }
      case "energy-desc": {
        const energy = (energyValues[b.energyLevel] || 2) - (energyValues[a.energyLevel] || 2)
        if (energy !== 0) return energy
        return comparePriorityDesc(a, b)
      }
      case "priority-desc": {
        const priority = comparePriorityDesc(a, b)
        if (priority !== 0) return priority
        return (energyValues[a.energyLevel] || 2) - (energyValues[b.energyLevel] || 2)
      }
      case "newest":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      default: {
        const unhandled: never = resolved
        return unhandled
      }
    }
  })
  return result
}

export function buildQuickAddTask(fields: {
  title: string
  firstStep: string
  energy: EnergyLevel
  category: string
  priority: PriorityLevel
}): NewTaskInput {
  return {
    title: fields.title.trim(),
    firstPhysicalStep:
      fields.firstStep.trim() ||
      `Open the relevant app or physical tool for ${fields.title.trim()}`,
    energyLevel: fields.energy,
    category: fields.category.trim() || "Personal",
    priority: fields.priority,
    whyItMatters: "Quick momentum to free up mental space",
    substeps: [
      { id: `sub_${Date.now()}_0`, text: "Start the first tiny piece", completed: false },
      { id: `sub_${Date.now()}_1`, text: "Execute the action", completed: false },
    ],
  }
}

export function buildMarkdownPlan(params: {
  tasks: MicroTask[]
  sortedTasks: MicroTask[]
  sortBy: SortOption
  activeCount: number
  completedCount: number
}): string {
  const { tasks, sortedTasks, sortBy, activeCount, completedCount } = params
  const sortLabel = SORT_OPTIONS.find((s) => s.id === resolveSortOption(sortBy))?.label
  const lines = [
    `# ADHD Action Plan (${new Date().toLocaleDateString()})`,
    "",
    `## Incomplete Tasks (${activeCount}) - Sorted by ${sortLabel}`,
    ...sortedTasks
      .filter((t) => !t.completed)
      .map(
        (t) =>
          `- [ ] **${t.title}** [${t.category}] (${t.energyLevel} energy · ${t.priority || "med"} priority)\n  - *First step:* ${t.firstPhysicalStep}`,
      ),
    "",
    `## Completed (${completedCount})`,
    ...tasks.filter((t) => t.completed).map((t) => `- [x] ${t.title} [${t.category}]`),
  ]
  return lines.join("\n")
}
