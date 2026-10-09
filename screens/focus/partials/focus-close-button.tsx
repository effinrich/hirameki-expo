import { useRouter } from "expo-router"

import { Button } from "../../../components/button/button"

export function FocusCloseButton() {
  const router = useRouter()
  return <Button label="Close" variant="ghost" onPress={() => router.back()} />
}
