type ConfettiListener = () => void

const listeners = new Set<ConfettiListener>()

export function subscribeNativeConfetti(listener: ConfettiListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function notifyNativeConfetti(): void {
  listeners.forEach((listener) => listener())
}
