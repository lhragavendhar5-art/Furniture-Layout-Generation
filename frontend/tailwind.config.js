/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          850: "#152c52",
          900: "#0f2347",
          950: "#0a1629",
        },
      },
      boxShadow: {
        card: "0 10px 40px -10px rgba(15, 35, 71, 0.25)",
      },
    },
  },
  plugins: [],
};
