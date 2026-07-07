import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // "Study Hall" palette — a private club room at midnight, not a generic SaaS dark mode.
        obsidian: "#0b0d10",       // background
        obsidianRaised: "#12161b", // panels
        parchment: "#ece6d6",      // light board squares / primary text on dark
        walnut: "#4a3728",         // dark board squares
        brass: "#c9a227",          // primary accent — brass plaque, not neon gold
        brassSoft: "rgba(201,162,39,0.16)",
        jade: "#1f6f5c",           // secondary accent — felt table green
        jadeSoft: "rgba(31,111,92,0.18)",
        ember: "#b1503f",          // captures / danger / red checkers
        line: "rgba(236,230,214,0.10)",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      boxShadow: {
        glass: "0 8px 30px 0 rgba(0,0,0,0.5)",
        brassGlow: "0 0 0 1px rgba(201,162,39,0.4), 0 0 24px rgba(201,162,39,0.25)",
        jadeGlow: "0 0 0 1px rgba(31,111,92,0.5), 0 0 24px rgba(31,111,92,0.25)",
      },
      backgroundImage: {
        vignette:
          "radial-gradient(circle at 50% 0%, rgba(201,162,39,0.06), transparent 45%), radial-gradient(circle at 100% 100%, rgba(31,111,92,0.08), transparent 40%)",
      },
      keyframes: {
        "ledger-in": {
          "0%": { opacity: "0", transform: "translateY(-4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "ledger-in": "ledger-in 0.25s ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config;
