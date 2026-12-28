import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { expect, fn, within } from "storybook/test"
import { View } from "react-native"

import { PAGES } from "./consts"
import { OnboardingPage } from "./partials/onboarding-page"
import { OnboardingSignInActions } from "./partials/onboarding-sign-in-actions"

const lastPage = PAGES[PAGES.length - 1]

const meta = {
  title: "Auth/OnboardingLastPage",
  render: () => {
    const page = lastPage
    return (
      <View className="bg-canvas" style={{ width: 360 }}>
        <OnboardingPage
          icon={page.icon}
          title={page.title}
          body={page.body}
          width={360}
          active
        />
        <View className="px-6 gap-3">
          <OnboardingSignInActions
            canSignIn
            appleSignInAvailable
            onGuest={fn()}
            onGoogle={fn()}
            onApple={fn()}
          />
        </View>
      </View>
    )
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const LastPage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("heading", { name: lastPage.title })).toBeInTheDocument()
    await expect(canvas.getByRole("button", { name: "Start as guest" })).toBeInTheDocument()
    await expect(canvas.getByRole("button", { name: "Sign in with Google" })).toBeInTheDocument()
    await expect(canvas.getByRole("button", { name: "Sign in with Apple" })).toBeInTheDocument()
  },
}
