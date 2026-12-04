import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0f172a",
          900: "#1e293b",
          800: "#334155",
          700: "#475569",
        },
        brand: {
          50: "#eef7fc",
          100: "#d7ecf7",
          200: "#b0d9ee",
          300: "#79bee0",
          400: "#3d9dcc",
          500: "#1784bd",
          600: "#0a73ab",
          700: "#085e8d",
          800: "#0a4e74",
          900: "#0d4160",
        },
        plum: {
          50: "#f6f3fa",
          100: "#ece5f5",
          200: "#d8cbea",
          500: "#5b3d8f",
          600: "#43286f",
          700: "#35205a",
        },
        sand: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
        },
        coral: {
          50: "#fff1f2",
          100: "#ffe4e6",
          200: "#fecdd3",
          300: "#fda4af",
        },
      },
      boxShadow: {
        glow: "0 30px 80px rgba(10, 115, 171, 0.18)",
      },
      backgroundImage: {
        "mesh-radial":
          "radial-gradient(circle at top left, rgba(10,115,171,0.10), transparent 34%), radial-gradient(circle at top right, rgba(67,40,111,0.06), transparent 28%), linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(248,250,252,1) 100%)",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
