import { describe, expect, test } from "bun:test"

import { CONFETTI_PARTICLE_COUNT } from "./consts"
import { particlesFor } from "./utils"

describe("particlesFor", () => {
  test("emits one particle per burst slot from the lower third", () => {
    const particles = particlesFor(1, 400, 800)
    expect(particles).toHaveLength(CONFETTI_PARTICLE_COUNT)
    expect(particles[0]?.originX).toBe(200)
    expect(particles[0]?.originY).toBe(600)
    expect(new Set(particles.map((particle) => particle.key)).size).toBe(CONFETTI_PARTICLE_COUNT)
  })
})
