import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17223b",
        panel: "#f1f4fb",
        line: "#e0e6f1",
        accent: "#4f46e5",
        warn: "#b45309"
      }
    }
  },
  plugins: []
};

export default config;
