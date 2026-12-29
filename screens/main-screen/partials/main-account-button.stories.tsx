import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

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
    await userEvent.click(
      canvas.getByRole("button", { name: "Account, signed in as Ada Lovelace" }),
    )
    const body = within(canvasElement.ownerDocument.body)
    await expect(await body.findByText(/Changes waiting to sync/i)).toBeInTheDocument()
    await expect(body.getByRole("button", { name: "Sign out" })).toBeInTheDocument()
    await userEvent.click(body.getByRole("button", { name: "Close" }))
    await waitFor(() => {
      expect(body.queryByText(/Changes waiting to sync/i)).not.toBeInTheDocument()
    })
  },
}
