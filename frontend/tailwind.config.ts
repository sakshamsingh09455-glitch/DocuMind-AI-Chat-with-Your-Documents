import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}", "./lib/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#18202f",
        paper: "#f7f5ef",
        pine: "#23685b",
        coral: "#d95c47",
        gold: "#d6a844"
      },
      boxShadow: {
        panel: "0 12px 34px rgba(24, 32, 47, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
