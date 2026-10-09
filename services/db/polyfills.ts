import * as ExpoCrypto from "expo-crypto"

function randomUUID(): ReturnType<Crypto["randomUUID"]> {
  const [a, b, c, d, e] = ExpoCrypto.randomUUID().split("-")
  if (a === undefined || b === undefined || c === undefined || d === undefined || e === undefined) {
    throw new Error("expo-crypto randomUUID returned an unexpected value")
  }
  return `${a}-${b}-${c}-${d}-${e}`
}

function getRandomValues<T extends ArrayBufferView>(array: T): T {
  return ExpoCrypto.getRandomValues(array)
}

// TanStack DB generates ids with crypto.randomUUID / getRandomValues, which Hermes lacks.
const cryptoRef = globalThis.crypto
if (!cryptoRef) {
  Object.defineProperty(globalThis, "crypto", {
    value: { getRandomValues, randomUUID },
    configurable: true,
  })
} else {
  if (!cryptoRef.getRandomValues) cryptoRef.getRandomValues = getRandomValues
  if (!cryptoRef.randomUUID) cryptoRef.randomUUID = randomUUID
}
