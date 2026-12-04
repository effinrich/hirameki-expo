import React, { useEffect, useState } from "react"
import { Animated, StyleSheet } from "react-native"

import { CONFETTI_DURATION_MS } from "../consts"

interface ConfettiParticleProps {
  color: string
  originX: number
  originY: number
  dx: number
  dy: number
}

export function ConfettiParticle({ color, originX, originY, dx, dy }: ConfettiParticleProps) {
  const [progress] = useState(() => new Animated.Value(0))

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: CONFETTI_DURATION_MS,
      useNativeDriver: true,
    })
    animation.start()
    return () => animation.stop()
  }, [progress])

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.particle,
        {
          backgroundColor: color,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [originX, originX + dx],
              }),
            },
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [originY, originY + dy],
              }),
            },
            {
              rotate: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ["0deg", "220deg"],
              }),
            },
          ],
          opacity: progress.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [1, 1, 0],
          }),
        },
      ]}
    />
  )
}

const styles = StyleSheet.create({
  particle: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 2,
  },
})
