import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { OnboardingSignInActions } from "./onboarding-sign-in-actions"

const meta = {
  title: "Auth/OnboardingSignInActions",
  component: OnboardingSignInActions,
  args: {
    canSignIn: true,
    appleSignInAvailable: true,
    onGuest: fn(),
    onGoogle: fn(),
    onApple: fn(),
  },
} satisfies Meta<typeof OnboardingSignInActions>

export default meta
type Story = StoryObj<typeof meta>

export const LastPage: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Start as guest" }))
    await expect(args.onGuest).toHaveBeenCalled()
    await userEvent.click(canvas.getByRole("button", { name: "Sign in with Google" }))
    await expect(args.onGoogle).toHaveBeenCalled()
    await userEvent.click(canvas.getByRole("button", { name: "Sign in with Apple" }))
    await expect(args.onApple).toHaveBeenCalled()
  },
}

export const GoogleDisabled: Story = {
  args: { canSignIn: false },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const google = canvas.getByRole("button", { name: "Sign in with Google" })
    await expect(google).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Start as guest" }))
    await expect(args.onGuest).toHaveBeenCalled()
  },
}

export const AppleHidden: Story = {
  args: { appleSignInAvailable: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole("button", { name: "Sign in with Apple" })).toBeNull()
  },
}
