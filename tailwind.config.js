/** @type {import('tailwindcss').Config} */
const { dark } = require("./theme/palettes")

const token = (name) => `var(--color-${name}, ${dark[name]})`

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
        canvas: token("canvas"),
        surface: token("surface"),
        field: token("field"),
        raised: token("raised"),
        divider: token("divider"),
        "text-primary": token("text-primary"),
        "text-secondary": token("text-secondary"),
        "text-tertiary": token("text-tertiary"),
        "border-field": token("border-field"),
        "border-control": token("border-control"),
        "on-accent": token("on-accent"),
        "on-selected": token("on-selected"),
        success: token("success"),
        "on-success": token("on-success"),
        "on-danger": token("on-danger"),
        // Nested groups so `bg-danger-muted` / `text-emphasis-text` resolve.
        // Flat `danger` / `accent` strings otherwise steal the name and the
        // `-muted` / `-text` suffixes are parsed as invalid opacity modifiers.
        danger: {
          DEFAULT: token("danger"),
          text: token("danger-text"),
          muted: token("danger-muted"),
        },
        accent: {
          DEFAULT: token("accent"),
          hover: token("accent-hover"),
        },
        selected: {
          DEFAULT: token("selected"),
          border: token("selected-border"),
        },
        link: {
          DEFAULT: token("link"),
          hover: token("link-hover"),
        },
        emphasis: {
          DEFAULT: token("emphasis"),
          text: token("emphasis-text"),
          muted: token("emphasis-muted"),
          border: token("emphasis-border"),
        },
        focus: {
          ring: token("focus-ring"),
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
