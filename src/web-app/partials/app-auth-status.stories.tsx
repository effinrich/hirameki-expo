import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { AppAuthErrorBanner } from "./app-auth-error-banner"
import { AppAuthStatus } from "./app-auth-status"

const meta = {
  title: "Auth/AppAuthStatus",
  component: AppAuthStatus,
  args: {
    currentUser: null,
    authLoading: false,
    onSignIn: fn(),
    onSignOut: fn(),
  },
} satisfies Meta<typeof AppAuthStatus>

export default meta
type Story = StoryObj<typeof meta>

export const SignedOut: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Google Sign-In" })
    await userEvent.click(button)
    await expect(args.onSignIn).toHaveBeenCalled()
  },
}

export const Loading: Story = {
  args: { authLoading: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Google Sign-In" })
    await expect(button).toBeDisabled()
  },
}

export const SignedInPhoto: Story = {
  args: {
    currentUser: {
      displayName: "Ada Lovelace",
      email: "ada@example.com",
      photoURL:
        "data:image/svg+xml," +
        encodeURIComponent(
          "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect fill='#52525b' width='64' height='64'/></svg>",
        ),
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole("button", { name: "Sign out" })
    await userEvent.click(button)
    await expect(args.onSignOut).toHaveBeenCalled()
  },
}

export const SignedInInitials: Story = {
  args: {
    currentUser: {
      displayName: "Grace Hopper",
      email: "grace@example.com",
      photoURL: null,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("button", { name: "Sign out" })).toBeInTheDocument()
    await expect(canvas.getByText("G")).toBeInTheDocument()
  },
}

const onDismiss = fn()

export const Error: Story = {
  render: (args) => (
    <div>
      <AppAuthErrorBanner message="Couldn't sign in with Google." onDismiss={onDismiss} />
      <AppAuthStatus {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    onDismiss.mockClear()
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("alert")).toHaveTextContent("Couldn't sign in with Google.")
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }))
    await expect(onDismiss).toHaveBeenCalled()
  },
}
