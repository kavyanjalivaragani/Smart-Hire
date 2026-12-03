/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        slate: { 950: '#10182b' },
        brand: {
          50: '#eff4ff', 100: '#dce8ff', 200: '#bfd3ff', 300: '#96b6ff',
          400: '#6b95f5', 500: '#4774e8', 600: '#315bd2', 700: '#2649b2',
          800: '#223e8e', 900: '#20366f',
        },
        amber: { 400: '#f7bd59', 500: '#e9a43d' },
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      borderRadius: { xl2: '1.25rem' },
      boxShadow: {
        soft: '0 12px 35px rgba(27, 45, 83, .07)',
        lift: '0 18px 50px rgba(27, 45, 83, .12)',
      },
    },
  },
  plugins: [],
};
