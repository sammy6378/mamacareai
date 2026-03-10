/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#6C63FF",
        secondary: "#8A84FF",
        background: "#F6F7FB",
        dark: "#1F1F39",
        card: "#FFFFFF",
        muted: "#9CA3AF",
      },

      borderRadius: {
        xl: "20px",
        "2xl": "28px",
      },

      fontFamily: {
        sans: ["Inter"],
        heading: ["Poppins"],
      }
    },
  },
  plugins: [],
}