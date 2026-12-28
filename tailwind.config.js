// Used by the /ydd/ demo page only; the main site has its own stylesheet.
export default {
  content: ["./ydd/**/*.{html,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        heading: ["Outfit", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      colors: {
        obsidian: {
          950: "#0a0908",
          900: "#120d0a",
          800: "#1a1410",
          700: "#231c16",
          600: "#2d251e",
        },
        amber: {
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
        },
        rust: {
          500: "#b45309",
          600: "#92400e",
          700: "#78350f",
        },
        crimson: {
          500: "#dc2626",
          600: "#991b1b",
        },
        warm: {
          50: "#faf5f0",
          100: "#f0e8e0",
          200: "#e8ddd3",
          300: "#c4b5a5",
          400: "#a89888",
        },
      },
    },
  },
};
