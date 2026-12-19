/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dce5f2',
          200: '#bccce6',
          300: '#8faad4',
          400: '#5b80bd',
          500: '#3961a5',
          600: '#294a8a',
          700: '#1e3a70',
          800: '#162b54',
          900: '#0f1f3d',
          950: '#091428',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
