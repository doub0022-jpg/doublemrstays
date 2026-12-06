import type { Config } from "tailwindcss";

const config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "20px",
        sm: "24px",
      },
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        ink: "#0B1320",
        lagoon: "#12324A",
        sunset: "#C8481F",
        "sunset-deep": "#A93A15",
        afterglow: "#F2A07B",
        sand: "#F4EDE2",
        dune: "#E5D9C6",
        pearl: "#FCFAF6",
        slate: "#5A6472",
        mist: "#A9B4C2",
        success: "#2F7D5B",
        warning: "#B7791F",
        error: "#B3261E",

        // Temporary compatibility aliases for components being redesigned in later batches.
        emerald: {
          DEFAULT: "#12324A",
          deep: "#0B1320",
          soft: "#244A63",
        },
        gold: {
          DEFAULT: "#C8481F",
          dark: "#A93A15",
        },
        ivory: "#FCFAF6",
        charcoal: "#0B1320",
      },
      fontFamily: {
        display: ["var(--font-instrument-serif)", "Georgia", "serif"],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
        sans: ["var(--font-manrope)", "Arial", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.6875rem", { lineHeight: "1rem" }],
      },
      borderRadius: {
        DEFAULT: "8px",
        card: "24px",
        input: "16px",
        pill: "9999px",
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
        26: "6.5rem",
        28: "7rem",
        30: "7.5rem",
        34: "8.5rem",
      },
      boxShadow: {
        soft: "0 8px 28px rgba(11, 19, 32, 0.06)",
        card: "0 16px 48px rgba(11, 19, 32, 0.09)",
        e3: "0 20px 56px rgba(11, 19, 32, 0.14)",
        floating: "0 24px 64px rgba(11, 19, 32, 0.14)",
        glow: "0 16px 64px rgba(242, 160, 123, 0.24)",
      },
      maxWidth: {
        site: "1280px",
      },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
