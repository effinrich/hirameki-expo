export function pushCompleteUndo<T>(stack: T[], item: T, max = 1): T[] {
  return [item, ...stack].slice(0, max)
}

export function peekCompleteUndo<T>(stack: T[]): T | null {
  return stack[0] ?? null
}

export function popCompleteUndo<T>(stack: T[]): { item: T | null; rest: T[] } {
  if (stack.length === 0) return { item: null, rest: stack }
  const [item, ...rest] = stack
  return { item, rest }
}

export function clearCompleteUndo<T>(_stack: T[]): T[] {
  return []
}
