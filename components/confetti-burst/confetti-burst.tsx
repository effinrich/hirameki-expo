import React, { useMemo } from "react"
import { useWindowDimensions, View } from "react-native"

import { CONFETTI_COLORS, CONFETTI_PARTICLE_COUNT } from "./consts"
import { useConfettiBurst } from "./hooks"
import { ConfettiParticle } from "./partials/confetti-particle"

function particlesFor(burstId: number, width: number, height: number) {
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

// Restores the canvas-confetti burst (45 particles, amber/emerald/indigo/pink) on native.
export function ConfettiBurst() {
  const burstId = useConfettiBurst()
  const { width, height } = useWindowDimensions()
  const particles = useMemo(
    () => (burstId === 0 ? [] : particlesFor(burstId, width, height)),
    [burstId, height, width],
  )

  if (particles.length === 0) return null

  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 80 }}
    >
      {particles.map((particle) => (
        <ConfettiParticle
          key={particle.key}
          color={particle.color}
          originX={particle.originX}
          originY={particle.originY}
          dx={particle.dx}
          dy={particle.dy}
        />
      ))}
    </View>
  )
}
