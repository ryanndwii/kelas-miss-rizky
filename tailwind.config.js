/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pastel: {
          pink: '#FDE4EA',
          purple: '#E9E2F7',
          yellow: '#FFF3CF',
          blue: '#DDF4FE',
          green: '#DCF6E8',
          brand: '#B05AD9'
        }
      }
    },
  },
  plugins: [],
}