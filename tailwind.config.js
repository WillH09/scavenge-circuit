/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // "Recycling & Eco-Workshop" light theme.
        circuit: {
          // Warm recycled-paper app background.
          bg: "#F6F8F5",
          // Crisp white card + panel surfaces.
          panel: "#FFFFFF",
          // Subtle sage hairline borders.
          border: "#DCE4DC",
          // Deep charcoal forest for primary text.
          ink: "#142119",
          // Slate moss for secondary text.
          muted: "#526358",
          // Lighter moss for placeholders + faint metadata.
          placeholder: "#63766A",
          // Vibrant recycling emerald.
          accent: "#16A34A",
          // Soft mint badge tint.
          "accent-tint": "#DCFCE7",
          // Deep emerald text that stays readable on mint/white.
          "accent-deep": "#15803D",
          // Warm solar amber for XP + match highlights.
          solar: "#D97706",
          "solar-tint": "#FEF3C7",
          // High-voltage hazard red (kept intentionally loud).
          alert: "#DC2626",
          "alert-tint": "#FEE2E2",
          "alert-deep": "#B91C1C",
          // Inactive bottom-tab slate.
          "tab-inactive": "#64748B",
        },
      },
    },
  },
  plugins: [],
};
