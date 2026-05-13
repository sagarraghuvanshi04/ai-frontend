/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0f",
        card: "#13131a",
        "card-hover": "#1a1a24",
        border: "#2a2a3a",
        "border-light": "#3a3a50",
        accent: "#6c63ff",
        "accent-light": "#8b85ff",
        green: "#22c55e",
        red: "#ef4444",
        yellow: "#f59e0b",
        muted: "#8888aa",
        dim: "#555570",
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
    },
  },
  plugins: [],
};
