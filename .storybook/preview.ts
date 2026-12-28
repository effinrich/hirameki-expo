import { createElement, type ReactElement } from "react"
import { definePreview } from "@storybook/react-native-web-vite"
import addonA11y from "@storybook/addon-a11y"
import addonDocs from "@storybook/addon-docs"
import addonVitest from "@storybook/addon-vitest"

import { StorybookTheme } from "./storybook-theme"

import "../global.css"

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonVitest()],
  decorators: [
    (Story): ReactElement => createElement(StorybookTheme, null, createElement(Story)),
  ],
  parameters: {
    a11y: {
      test: "error",
    },
    layout: "padded",
    backgrounds: {
      default: "canvas",
      values: [{ name: "canvas", value: "#0a0a0a" }],
    },
  },
})
