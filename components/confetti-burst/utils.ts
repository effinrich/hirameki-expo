import { CONFETTI_COLORS, CONFETTI_PARTICLE_COUNT } from "./consts"

export function particlesFor(burstId: number, width: number, height: number) {
  const originX = width / 2
  const originY = height * 0.75
  return Array.from({ length: CONFETTI_PARTICLE_COUNT }, (_, index) => {
    const angle = (Math.PI * 2 * index) / CONFETTI_PARTICLE_COUNT + burstId
    const distance = 80 + ((index * 37 + burstId * 13) % 140)
    return {
      key: `${burstId}-${index}`,
      color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
      originX,
      originY,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance - 120,
    }
  })
}
