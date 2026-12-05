import { useEffect, useState } from "react"

import { subscribeNativeConfetti } from "../../utils/confetti-bus"

export function useConfettiBurst() {
  const [burstId, setBurstId] = useState(0)

  useEffect(() => {
    return subscribeNativeConfetti(() => setBurstId((id) => id + 1))
  }, [])

  return burstId
}
