/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cmsBlue: {
          DEFAULT: '#003E7E',
          light: '#0a529c',
          dark: '#002954',
          hover: '#003266'
        },
        cmsGold: {
          DEFAULT: '#F4C542',
          light: '#ffd65c',
          dark: '#c49a1f',
          hover: '#f5cc5c'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif']
      }
    },
  },
  plugins: [],
}
