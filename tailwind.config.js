/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Primary deep navy — hero, navbar, dashboards, footer
        navy: {
          50: '#E8EEF9',
          100: '#CBD9EE',
          200: '#96AECD',
          300: '#5F7CA6',
          400: '#31517A',
          500: '#1D3557', // secondary slate navy
          600: '#16294A',
          700: '#112240', // midnight — cards / panels
          800: '#0D1B33',
          900: '#0A192F', // primary deep navy
          950: '#060F1F',
        },
        accent: {
          DEFAULT: '#38BDF8',
          300: '#7DD3FC',
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
          700: '#0369A1',
        },
        gold: {
          DEFAULT: '#F59E0B',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        ink: '#0F172A',
        mist: '#F8FAFC',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(56,189,248,0.18), 0 18px 50px -24px rgba(2,132,199,0.55)',
        card: '0 1px 2px rgba(15,23,42,0.06), 0 10px 30px -18px rgba(15,23,42,0.35)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.3s ease-out both',
      },
    },
  },
  plugins: [],
}
