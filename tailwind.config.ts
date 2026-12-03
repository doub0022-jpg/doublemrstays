import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { emerald: { DEFAULT: "#0B3D2E", deep: "#072A20", soft: "#14573F" }, gold: { DEFAULT: "#C9A96E", dark: "#8A6D35" }, ivory: "#FAF7F0", charcoal: "#1C1C1A" },
    fontFamily: { serif: ["var(--font-serif)", "Georgia", "serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
  } },
  plugins: [],
} satisfies Config;
