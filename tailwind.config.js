/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#C16B3E',
        'primary-dark': '#9A5632',
        brown: '#874B2C',
        ink: '#4B4E4B',
        ink2: '#646864',
        ink3: '#7D827D',
        line: '#E5E6E5',
        cream: '#FDF9F7',
        chip: '#AD6038',
        teal: '#00B9A2',
        green: '#418B47',
        'green-bg': '#ECF8EF',
        red: '#B82B14',
        'red-bg': '#FDEDEA',
        amber: '#B88400',
        'amber-bg': '#FFF8E5',
        stone: '#F4F2F0',
      },
      fontFamily: {
        ui: ['"Lexend Deca"', 'system-ui', 'sans-serif'],
        num: ['Figtree', 'system-ui', 'sans-serif'],
        serif: ['"Libre Caslon Text"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
