import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#f4eee8",
        canvas: "#161210",
        brand: "#c86b5a",
        accent: "#c86b5a",
      },
    },
  },
} satisfies Config;
