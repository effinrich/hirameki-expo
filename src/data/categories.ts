import { CategoryConfig } from "../types"

// Priority Areas hues from DESIGN_SYSTEM.md §2 (Obsidian & Solar).
export const DEFAULT_CATEGORIES: CategoryConfig[] = [
  {
    id: "work",
    name: "Work",
    color: "#818cf8", // Indigo
    bgLight: "bg-indigo-500/10",
    textColor: "text-indigo-400",
    borderColor: "border-indigo-500/30",
    icon: "Briefcase",
    description: "Professional projects, deadlines, emails, and meetings",
  },
  {
    id: "personal",
    name: "Personal",
    color: "#fbbf24", // Solar amber
    bgLight: "bg-amber-500/10",
    textColor: "text-amber-400",
    borderColor: "border-amber-500/30",
    icon: "Home",
    description: "Home, hobbies, social relationships, and self-care",
  },
  {
    id: "health",
    name: "Health",
    color: "#34d399", // Emerald (battery-low / success)
    bgLight: "bg-emerald-500/10",
    textColor: "text-emerald-400",
    borderColor: "border-emerald-500/30",
    icon: "Heart",
    description: "Exercise, medication, nutrition, sleep, and medical visits",
  },
  {
    id: "admin",
    name: "Finance / Admin",
    color: "#38bdf8", // Sky
    bgLight: "bg-sky-500/10",
    textColor: "text-sky-400",
    borderColor: "border-sky-500/30",
    icon: "Landmark",
    description: "Bills, paperwork, taxes, banking, subscriptions",
  },
  {
    id: "errands",
    name: "Errands",
    color: "#a78bfa", // Violet
    bgLight: "bg-violet-500/10",
    textColor: "text-violet-400",
    borderColor: "border-violet-500/30",
    icon: "ShoppingBag",
    description: "Groceries, pickups, post office, car maintenance",
  },
  {
    id: "creative",
    name: "Creative",
    color: "#e879f9", // Fuchsia
    bgLight: "bg-fuchsia-500/10",
    textColor: "text-fuchsia-400",
    borderColor: "border-fuchsia-500/30",
    icon: "Palette",
    description: "Writing, building, designing, coding, and brainstorming",
  },
]

export function getCategoryStyle(categoryName: string): CategoryConfig {
  const normalized = categoryName.trim().toLowerCase()
  const found = DEFAULT_CATEGORIES.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      c.id.toLowerCase() === normalized ||
      (normalized.includes("work") && c.id === "work") ||
      (normalized.includes("health") && c.id === "health") ||
      (normalized.includes("personal") && c.id === "personal") ||
      (normalized.includes("admin") && c.id === "admin") ||
      (normalized.includes("finance") && c.id === "admin") ||
      (normalized.includes("errand") && c.id === "errands") ||
      (normalized.includes("creat") && c.id === "creative"),
  )

  if (found) return found

  // Fallback styling for custom categories
  return {
    id: normalized.replace(/\s+/g, "-"),
    name: categoryName,
    color: "#E5E5E5",
    bgLight: "bg-neutral-800/80",
    textColor: "text-neutral-300",
    borderColor: "border-neutral-700/60",
    icon: "Tag",
    description: "Custom category",
  }
}
