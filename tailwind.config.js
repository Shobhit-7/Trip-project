/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        rust: {
          50: "#FBF1EC",
          100: "#F6E0D5",
          200: "#EFC0AA",
          300: "#E89F7E",
          400: "#DF7E4F",
          500: "#D55D27",
          600: "#B14B1F",
          700: "#843817",
          800: "#57250F",
          900: "#2A1208"
        },
        nomyellow: {
          50: "#FFFFE0",
          100: "#FFFE80",
          200: "#FFFE00",
          300: "#CCCB00",
          400: "#999900",
          500: "#666600"
        },
        ink: {
          50: "#E9E7E5",
          100: "#C8C5C2",
          200: "#9B9793",
          300: "#6E6964",
          400: "#403C38",
          500: "#1C1B1A",
          600: "#171615",
          700: "#110F0F",
          800: "#0C0B0A",
          900: "#060505"
        },
        olive: {
          50: "#F3F3E8",
          100: "#DEE1BB",
          200: "#CCCFA0",
          300: "#A7AB6D",
          400: "#7A7E3F",
          500: "#45471D",
          600: "#383A18",
          700: "#2A2B11",
          800: "#1D1D0B",
          900: "#0F0E05"
        },
        sand: {
          50: "#FBF4E8",
          100: "#F0E1C4",
          200: "#E0C99A",
          300: "#D1B788",
          400: "#B19868",
          500: "#91794B",
          600: "#6E5C39",
          700: "#4A3F26",
          800: "#271F13",
          900: "#130F09"
        },
        cream: {
          50: "#FFFFFF",
          100: "#FFFBF5",
          200: "#FBEEDC",
          300: "#F4DDC0",
          400: "#E9C58D",
          500: "#D9A659"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"]
      },
      boxShadow: {
        card: "0 1px 2px rgba(28,27,26,0.04), 0 4px 16px rgba(28,27,26,0.06)",
        hover: "0 6px 24px rgba(28,27,26,0.12)"
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" }
        }
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out both",
        "fade-in": "fade-in 0.3s ease-out both",
        "scale-in": "scale-in 0.2s ease-out both"
      }
    }
  },
  plugins: []
};
