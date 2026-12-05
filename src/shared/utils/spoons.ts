import { logWarn } from "./logger"

export type SpoonCount = 1 | 2 | 3
export type EnergyLevel = "low" | "medium" | "high"

export const SPOON_COUNTS = [1, 2, 3] as const
export const ENERGY_LEVELS = ["low", "medium", "high"] as const
export const MIN_SPOONS = 1
export const MAX_SPOONS = 3
export const DEFAULT_SPOONS: SpoonCount = 2

export const ENERGY_TO_SPOONS = { low: 1, medium: 2, high: 3 } as const satisfies Record<
  EnergyLevel,
  SpoonCount
>
export const SPOONS_TO_ENERGY = { 1: "low", 2: "medium", 3: "high" } as const satisfies Record<
  SpoonCount,
  EnergyLevel
>

export function isSpoonCount(value: unknown): value is SpoonCount {
  return value === 1 || value === 2 || value === 3
}

export function isEnergyLevel(value: unknown): value is EnergyLevel {
  return value === "low" || value === "medium" || value === "high"
}

export function clampSpoons(value: number): SpoonCount {
  if (!Number.isFinite(value)) return DEFAULT_SPOONS
  const rounded = Math.round(value)
  if (rounded <= MIN_SPOONS) return MIN_SPOONS
  if (rounded >= MAX_SPOONS) return MAX_SPOONS
  return 2
}

export function coerceSpoons(value: unknown): SpoonCount | undefined {
  if (isSpoonCount(value)) return value
  if (typeof value === "number" && Number.isFinite(value)) return clampSpoons(value)
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return clampSpoons(parsed)
  }
  return undefined
}

export function spoonsFromEnergy(energy: unknown): SpoonCount {
  if (isEnergyLevel(energy)) return ENERGY_TO_SPOONS[energy]
  return DEFAULT_SPOONS
}

export function energyFromSpoons(spoons: SpoonCount): EnergyLevel {
  return SPOONS_TO_ENERGY[spoons]
}

export function spoonsLabel(spoons: SpoonCount): string {
  return `${spoons} of ${MAX_SPOONS} spoons`
}

export function parseSpoons(record: { spoons?: unknown; energyLevel?: unknown }): SpoonCount {
  if (record.spoons != null) {
    const fromSpoons = coerceSpoons(record.spoons)
    if (fromSpoons !== undefined) return fromSpoons
    logWarn("Invalid spoons value; falling back", record.spoons)
  }
  if (record.energyLevel != null) {
    if (isEnergyLevel(record.energyLevel)) return spoonsFromEnergy(record.energyLevel)
    logWarn("Invalid energyLevel value; using default spoons", record.energyLevel)
  }
  return DEFAULT_SPOONS
}

export function spoonsFields(record: { spoons?: unknown; energyLevel?: unknown }): {
  spoons: SpoonCount
  energyLevel: EnergyLevel
} {
  const spoons = parseSpoons(record)
  return { spoons, energyLevel: energyFromSpoons(spoons) }
}
