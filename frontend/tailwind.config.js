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
