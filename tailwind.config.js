/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#070B18",
          900: "#0A1128",
          800: "#0F1B3C",
          700: "#13294B",
          600: "#1B3A63",
          500: "#24497D",
        },
        accent: {
          400: "#5C8EFF",
          500: "#2F6FED",
          600: "#2458C4",
        },
        silver: {
          100: "#F4F6FA",
          200: "#E3E8F2",
          300: "#B8C4D9",
          400: "#8C9BB8",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(7,11,24,0.6), 0 12px 32px -8px rgba(7,11,24,0.55)",
        glow: "0 0 0 1px rgba(92,142,255,0.25), 0 0 40px -8px rgba(47,111,237,0.45)",
      },
      backgroundImage: {
        "radial-fade":
          "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(47,111,237,0.18), transparent)",
        "card-sheen":
          "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.06) 35%, transparent 50%)",
      },
      letterSpacing: {
        widest2: "0.22em",
      },
    },
  },
  plugins: [],
};
