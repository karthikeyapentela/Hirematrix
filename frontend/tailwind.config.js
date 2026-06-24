/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#185FA5',
        'primary-dark': '#5BB8F5',
        accent: '#1D9E75',
        'neutral-dark': '#2C2C2A',
        surface: '#F8F9FC',
        'dark-bg': '#14181F',
        'dark-card': '#1E2330',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
