import type { Config } from "tailwindcss";
export default {
 content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
 theme: { extend: {
  colors: {
   emerald: { DEFAULT: "#173D32", deep: "#173D32", soft: "#245847" },
   gold: { DEFAULT: "#C5A46D", dark: "#8A7045" },
   ivory: "#F8F6F0",
   charcoal: "#242424"
  },
  fontFamily: { serif: ["var(--font-serif)", "Georgia", "serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
 } },
 plugins: [],
} satisfies Config;
