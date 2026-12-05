import { Link, Stack } from "expo-router"
import { Text, View } from "react-native"

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: "Not found" }} />
      <View className="flex-1 items-center justify-center bg-neutral-950 p-6">
        <Text className="text-lg font-bold text-neutral-100">This screen does not exist.</Text>
        <Link href="/" className="mt-4 min-h-11 text-base text-link underline underline-offset-4">
          Go to home
        </Link>
      </View>
    </>
  )
}
