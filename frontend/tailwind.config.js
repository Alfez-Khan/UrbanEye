/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        aurora: {
          deepest: "#0a0f1e",
          dark: "#0f172a",
          base: "#1e293b",
          surface: "#334155",
        },
        glass: {
          card: "rgba(30, 41, 59, 0.6)",
          "card-hover": "rgba(30, 41, 59, 0.8)",
          border: "rgba(148, 163, 184, 0.12)",
          "border-light": "rgba(148, 163, 184, 0.2)",
        },
        emerald: {
          DEFAULT: "#10b981",
          light: "#34d399",
          dark: "#059669",
          glow: "rgba(16, 185, 129, 0.15)",
        },
        violet: {
          DEFAULT: "#8b5cf6",
          light: "#a78bfa",
          dark: "#7c3aed",
          glow: "rgba(139, 92, 246, 0.15)",
        },
        rose: {
          DEFAULT: "#f43f5e",
          light: "#fb7185",
        },
        amber: {
          DEFAULT: "#f59e0b",
          light: "#fbbf24",
        },
        sky: {
          DEFAULT: "#0ea5e9",
          light: "#38bdf8",
        },
        txt: {
          primary: "#f1f5f9",
          secondary: "#94a3b8",
          muted: "#64748b",
        },
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.5rem",
        full: "9999px",
      },
      animation: {
        "float-slow": "float 20s ease-in-out infinite",
        "float-mid": "float 15s ease-in-out infinite reverse",
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(30px, -20px) scale(1.05)" },
          "66%": { transform: "translate(-20px, 15px) scale(0.95)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};
