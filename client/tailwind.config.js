/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        "surface": "#031427",
        "surface-container-high": "#1b2b3f",
        "surface-container-low": "#0b1c30",
        "surface-bright": "#2a3a4f",
        "primary": "#b8c3ff",
        "on-primary": "#002388",
        "secondary-container": "#6f00be",
        "on-secondary-container": "#d6a9ff",
        "on-surface-variant": "#c4c5d9",
        "primary-fixed-dim": "#b8c3ff",
      },
      spacing: {
        "gutter": "16px",
        "margin-desktop": "32px",
        "md": "24px",
      },
    },
  },
  plugins: [],
}