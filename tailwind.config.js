/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#05070f",
        foreground: "#f8fafc",
        panel: {
          bg: "#0b1021",
          border: "#172244",
          header: "#0f162e",
        },
        gold: {
          light: "#fef3c7",
          primary: "#d97706",
          accent: "#fbbf24",
          dark: "#78350f",
        },
        bull: {
          light: "#d1fae5",
          primary: "#10b981",
          accent: "#34d399",
          dark: "#065f46",
        },
        bear: {
          light: "#fee2e2",
          primary: "#ef4444",
          accent: "#f87171",
          dark: "#991b1b",
        },
        grid: {
          color: "#131b35",
        }
      },
      fontFamily: {
        sans: ['Segoe UI', 'Noto Sans Thai', 'Tahoma', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
};
