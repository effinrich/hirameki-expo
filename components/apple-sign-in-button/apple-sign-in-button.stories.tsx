import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { AppleSignInButton } from "./apple-sign-in-button"

const meta = {
  title: "Auth/AppleSignInButton",
  component: AppleSignInButton,
  args: {
    onPress: fn(),
  },
} satisfies Meta<typeof AppleSignInButton>

export default meta
type Story = StoryObj<typeof meta>

export const Full: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Sign in with Apple" })
    await userEvent.click(button)
    await expect(args.onPress).toHaveBeenCalled()
  },
}

export const Compact: Story = {
  args: { compact: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Sign in with Apple" })
    await userEvent.click(button)
    await expect(args.onPress).toHaveBeenCalled()
  },
}
