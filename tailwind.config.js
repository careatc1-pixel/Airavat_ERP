/** Airavat brand palette — sampled from the logo (navy #0B3764) */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./modules/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        airavat: {
          50: "#F3F7FB",
          100: "#E6EEF7",
          200: "#C8D9EC",
          300: "#9DB9D9",
          400: "#5E8DBE",
          500: "#2D6AA3",
          600: "#164B80",
          700: "#0B3764", // logo navy
          800: "#082B4F",
          900: "#051D36",
        },
      },
      boxShadow: { card: "0 1px 3px rgba(11,55,100,.08), 0 4px 14px rgba(11,55,100,.06)" },
    },
  },
  plugins: [],
};
