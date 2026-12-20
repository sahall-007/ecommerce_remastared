/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#172554',
          100: '#1e3a8a',
          200: '#2563eb',
          500: '#1d4ed8', // Darkened blue (previously #3B82F6)
          600: '#1e40af', // Darkened royal blue (previously #2563eb)
          700: '#1e3a8a', // Darkened deep navy blue (previously #1d4ed8)
          800: '#172554',
          900: '#0f172a',
        },
        blue: {
          50: '#172554',
          100: '#1e3a8a',
          200: '#2563eb',
          300: '#3b82f6',
          400: '#60a5fa',
          500: '#1d4ed8', // Darkened blue
          600: '#1e40af', // Darkened blue
          700: '#1e3a8a', // Darkened deep navy blue
          800: '#172554',
          900: '#0f172a',
        },
      },
    },
  },
  plugins: [],
}
