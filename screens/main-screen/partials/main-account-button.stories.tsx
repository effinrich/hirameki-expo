import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { Alert } from "react-native"
import { expect, fn, userEvent, within } from "storybook/test"

import { MainAccountButton } from "./main-account-button"

const meta = {
  title: "Auth/MainAccountButton",
  component: MainAccountButton,
  args: {
    user: null,
    onPromptSignIn: fn(),
    onSignOut: fn() as () => Promise<void>,
    hasUnsyncedChanges: (() => false) as () => boolean,
  },
} satisfies Meta<typeof MainAccountButton>

export default meta
type Story = StoryObj<typeof meta>

export const SignedOut: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Sign in" })
    await userEvent.click(button)
    await expect(args.onPromptSignIn).toHaveBeenCalled()
  },
}

export const SignedIn: Story = {
  args: {
    user: { displayName: "Ada Lovelace", email: "ada@example.com" },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole("button", { name: "Account, signed in as Ada Lovelace" }),
    ).toBeInTheDocument()
  },
}

export const UnsyncedChanges: Story = {
  args: {
    user: { displayName: "Ada Lovelace", email: "ada@example.com" },
    hasUnsyncedChanges: () => true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const alert = fn()
    const original = Alert.alert
    Alert.alert = alert as typeof Alert.alert
    try {
      await userEvent.click(
        canvas.getByRole("button", { name: "Account, signed in as Ada Lovelace" }),
      )
      await expect(alert).toHaveBeenCalled()
      expect(String(alert.mock.calls[0]?.[1] ?? "")).toMatch(/haven.t synced/i)
    } finally {
      Alert.alert = original
    }
  },
}
