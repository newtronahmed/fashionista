import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#141816",
        canvas: "#eef0ea",
        brand: "#8f2d56",
        accent: "#9a7b3c",
      },
    },
  },
} satisfies Config;
