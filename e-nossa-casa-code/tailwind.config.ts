import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        watermelon: {
          DEFAULT: "#FF385C",
          dark: "#E0245E",
          light: "#FF6B81",
          soft: "#FFF0F3",
        },
        ink: "#1A1A1E",
        muted: "#6B7280",
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
      borderRadius: { xl: "1rem", "2xl": "1.25rem" },
      boxShadow: { soft: "0 8px 30px rgba(0,0,0,0.06)" },
    },
  },
  plugins: [],
};
export default config;
