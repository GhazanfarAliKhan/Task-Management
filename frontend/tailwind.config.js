/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        brand: {
          50: '#F2F0FF', 100: '#E7E3FF', 200: '#D0C9FF', 300: '#B0A5FF', 400: '#8B7BF5',
          500: '#6F5EE8', 600: '#5B4BDB', 700: '#4A3BBF', 800: '#3B3096', 900: '#2D2570',
        },
        ink: { DEFAULT: '#1E1B3A', soft: '#2A2650', line: '#38336A' },
        canvas: '#F3F4F9',
      },
      boxShadow: {
        card: '0 1px 2px rgba(30,27,58,.05), 0 4px 16px -6px rgba(30,27,58,.08)',
        pop: '0 20px 50px -12px rgba(30,27,58,.35)',
      },
      keyframes: {
        enter: { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
        toast: { from: { opacity: 0, transform: 'translateX(16px)' }, to: { opacity: 1, transform: 'none' } },
        pop: { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        enter: 'enter .25s ease-out',
        toast: 'toast .25s ease-out',
        pop: 'pop .18s ease-out',
      },
    },
  },
  plugins: [],
};
