/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          white: '#FFFFFF',
          bg: '#FAFAFF',
          purple: '#673AB7',
          'purple-dark': '#39205F',
          'purple-light': '#EEE7FA',
          orange: '#FF8A32',
          'orange-light': '#FFF0E3',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'purple-sm': '0 2px 10px -2px rgba(103, 58, 183, 0.08)',
        'purple-md': '0 10px 28px -6px rgba(57, 32, 95, 0.12)',
        'purple-lg': '0 20px 44px -10px rgba(57, 32, 95, 0.16)',
        'orange-glow': '0 8px 24px -4px rgba(255, 138, 50, 0.28)',
      },
    },
  },
  plugins: [],
};
