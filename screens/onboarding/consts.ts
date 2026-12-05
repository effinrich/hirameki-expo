import { BatteryMedium, Brain, Crosshair } from "../../theme/icons"

export const PAGES = [
  {
    id: "dump",
    icon: Brain,
    title: "Dump it all out",
    body: "Type or say everything swirling in your head. Hira turns the mess into tiny steps you can start.",
  },
  {
    id: "energy",
    icon: BatteryMedium,
    title: "Match your spoons",
    body: "Start with 1-spoon steps, or put 3-spoon steps first.",
  },
  {
    id: "focus",
    icon: Crosshair,
    title: "One thing at a time",
    body: "Focus on a single step with a timer. Park stray thoughts so they don't pull you away.",
  },
] as const
