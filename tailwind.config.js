/** @type {import('tailwindcss').Config} */
const tokens = require("./theme/colors")

module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ...tokens,
        // Nested groups so `bg-danger-muted` / `text-emphasis-text` resolve.
        // Flat `danger` / `accent` strings otherwise steal the name and the
        // `-muted` / `-text` suffixes are parsed as invalid opacity modifiers.
        danger: {
          DEFAULT: tokens.danger,
          text: tokens["danger-text"],
          muted: tokens["danger-muted"],
        },
        accent: {
          DEFAULT: tokens.accent,
          hover: tokens["accent-hover"],
        },
        selected: {
          DEFAULT: tokens.selected,
          border: tokens["selected-border"],
        },
        link: {
          DEFAULT: tokens.link,
          hover: tokens["link-hover"],
        },
        emphasis: {
          DEFAULT: tokens.emphasis,
          text: tokens["emphasis-text"],
          muted: tokens["emphasis-muted"],
          border: tokens["emphasis-border"],
        },
        focus: {
          ring: tokens["focus-ring"],
        },
        amber: {
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
        },
      },
      // iOS HIG default (Large) sizes; RN scales them with Dynamic Type / Android font scale.
      fontSize: {
        micro: ["10px", "14px"],
        footnote: ["13px", "18px"],
        subhead: ["15px", "20px"],
        body: ["17px", "24px"],
        title3: ["20px", "26px"],
        title2: ["22px", "28px"],
        title1: ["28px", "34px"],
        display: ["72px", "80px"],
      },
      minHeight: {
        touch: "44px",
        control: "48px",
        cta: "56px",
      },
      minWidth: {
        touch: "44px",
      },
    },
  },
  plugins: [],
}
