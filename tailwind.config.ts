import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0F1B33",
        paper: "#F3EEE3",
        teal: "#0F766E",
        gold: "#E0A93B",
        muted: "#586178",
        line: "#E4DCCB",
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      borderRadius: {
        card: "22px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,27,51,0.04), 0 8px 24px rgba(15,27,51,0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
