/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Cormorant Garamond'", "Georgia", "serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
      },
      colors: {
        ivory: "#FBF8F3",
        pearl: "#F4EFE7",
        champagne: "#E9DCC4",
        blush: "#E8D2CC",
        plum: "#5A3450",
        navy: "#1F2A44",
        graphite: "#23252B",
        gold: {
          50: "#FBF6EC",
          100: "#F3E8CE",
          200: "#E7D29C",
          300: "#D9B96A",
          400: "#C9A04A",
          500: "#B6873A",
          600: "#946B2C",
          700: "#735224",
          800: "#523A1A",
          900: "#332311",
        },
      },
      boxShadow: {
        soft: "0 10px 40px -15px rgba(35, 37, 43, 0.18)",
        glow: "0 20px 80px -30px rgba(182, 135, 58, 0.45)",
        card: "0 6px 30px -12px rgba(35, 37, 43, 0.18)",
      },
      backgroundImage: {
        "radial-fade":
          "radial-gradient(1200px 600px at 50% -10%, rgba(182,135,58,0.18), transparent 60%)",
      },
      letterSpacing: {
        widest2: "0.35em",
      },
    },
  },
  plugins: [],
};
