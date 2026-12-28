/** @type {import('tailwindcss').Config} */
const path = require("node:path")

const base = require("../tailwind.config.js")

module.exports = {
  ...base,
  // NativeWind's web runtime throws if CSS injects `darkMode: media` after JS
  // load (Vite). Class mode keeps the observer from calling set() on media.
  darkMode: "class",
  content: [
    path.join(__dirname, "../app/**/*.{js,jsx,ts,tsx}"),
    path.join(__dirname, "../components/**/*.{js,jsx,ts,tsx}"),
    path.join(__dirname, "../screens/**/*.{js,jsx,ts,tsx}"),
    path.join(__dirname, "../hooks/**/*.{js,jsx,ts,tsx}"),
    path.join(__dirname, "../src/**/*.{js,jsx,ts,tsx}"),
    path.join(__dirname, "./**/*.{js,jsx,ts,tsx}"),
  ],
}
