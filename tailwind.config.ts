import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07080b",
          900: "#0c0e13",
          800: "#13161d",
          700: "#1c2029",
          600: "#262b37",
          500: "#3a4050",
          400: "#6b7280",
          300: "#9ca3af",
          200: "#d1d5db",
          100: "#f3f4f6",
        },
        accent: {
          DEFAULT: "#5b8cff",
          hover: "#3d75ff",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Inter",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        glow: "0 10px 40px -10px rgba(91, 140, 255, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
