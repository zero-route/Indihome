import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#D90024",
          dark: "#A9001C",
          soft: "#FFF0F2",
          coral: "#FF6B78"
        }
      },
      boxShadow: {
        soft: "0 18px 55px rgba(31, 15, 23, .08)"
      }
    }
  },
  plugins: []
};

export default config;
