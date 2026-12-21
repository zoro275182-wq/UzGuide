/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        bg: {
          primary: '#090D16',
          secondary: '#0F172A'
        },
        accent: {
          gold: '#F59E0B',
          emerald: '#10B981'
        }
      }
    }
  },
  plugins: []
};
