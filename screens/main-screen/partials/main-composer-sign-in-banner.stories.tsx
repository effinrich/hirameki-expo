import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { MainComposerSignInBanner } from "./main-composer-sign-in-banner"

const meta = {
  title: "Auth/MainComposerSignInBanner",
  component: MainComposerSignInBanner,
  args: {
    tone: "info",
    title: "Sign in to use AI",
    message: "Hira's AI needs an account. Your text is still here.",
    canSignIn: true,
    appleSignInAvailable: true,
    onSignIn: fn(),
    onSignInWithApple: fn(),
  },
} satisfies Meta<typeof MainComposerSignInBanner>

export default meta
type Story = StoryObj<typeof meta>

export const SignedOutAiBlocked: Story = {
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

export const AppleHidden: Story = {
  args: { appleSignInAvailable: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole("button", { name: "Sign in with Apple" })).toBeNull()
    await expect(canvas.getByRole("button", { name: "Sign in with Google" })).toBeInTheDocument()
  },
}

export const Error: Story = {
  args: {
    tone: "error",
    title: "Couldn't sign in with Google",
    message: "You can keep using Hira as a guest.",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Couldn't sign in with Google")).toBeInTheDocument()
    await expect(canvas.getByRole("button", { name: "Sign in with Google" })).toBeInTheDocument()
  },
}
