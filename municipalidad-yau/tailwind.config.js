/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'yau-blue': '#1e40af', // Azul institucional para Yau
        'yau-indigo': '#3b82f6',
      },
      fontFamily: {
        'inter': ['Inter', 'sans-serif'], // Fuente moderna si la quieres
      },
    },
  },
  plugins: [],
}