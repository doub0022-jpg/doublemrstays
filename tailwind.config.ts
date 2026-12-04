import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { emerald: { DEFAULT: "#24211C", deep: "#171613", soft: "#49443A" }, gold: { DEFAULT: "#C6A15B", dark: "#92713B" }, ivory: "#FFFFFF", charcoal: "#24211C" },
    fontFamily: { serif: ["var(--font-serif)", "Georgia", "serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
  } },
  plugins: [],
} satisfies Config;
