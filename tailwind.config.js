/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        'heading': ['"Bree Serif"', 'serif'],
        'sans': ['Ubuntu', 'sans-serif'],
      },
      colors: {
        'brand': {
          'light': '#E9F1FA',
          'primary': '#00ABE4',
          'dark': '#0095CC',
        },
      },
    },
  },
  plugins: [],
};
