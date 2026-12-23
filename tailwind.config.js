/** @type {import('tailwindcss').Config} */
export default {
  // curriculumData.js contém classes (SUBJECT_PALETTE, STATUS) — precisa estar aqui
  // ou o purge remove as cores das disciplinas/status.
  darkMode: "class",
  content: [
    "./views/*.jsx",
    "./index.html",
    "./*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: Object.fromEntries(
        ["canvas", "card", "soft", "line", "ink", "muted", "brand"].map((c) => [c, `rgb(var(--${c}) / <alpha-value>)`])
      ),
      boxShadow: { card: "0 1px 3px rgb(0 0 0 / .08)" },
    },
  },
  plugins: [],
};
