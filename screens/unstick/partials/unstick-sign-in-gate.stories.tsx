import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { UnstickSignInGate } from "./unstick-sign-in-gate"

const meta = {
  title: "Auth/UnstickSignInGate",
  component: UnstickSignInGate,
  args: {
    canSignIn: true,
    appleSignInAvailable: true,
    onSignIn: fn(),
    onSignInWithApple: fn(),
  },
} satisfies Meta<typeof UnstickSignInGate>

export default meta
type Story = StoryObj<typeof meta>

export const SignInGate: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Sign in with Google" }))
    await expect(args.onSignIn).toHaveBeenCalled()
    await userEvent.click(canvas.getByRole("button", { name: "Sign in with Apple" }))
    await expect(args.onSignInWithApple).toHaveBeenCalled()
  },
}

export const GoogleDisabled: Story = {
  args: { canSignIn: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole("button", { name: "Sign in with Google" })).toBeNull()
    await expect(canvas.getByRole("button", { name: "Sign in with Apple" })).toBeInTheDocument()
  },
}
