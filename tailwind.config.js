/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        solar: {
          DEFAULT: '#FF6B1A',
          soft: '#FF8C3B',
          tint: '#FFF3EB',
          border: '#FFD4B8',
        },
        ink: {
          primary: '#0F1117',
          secondary: '#5B6270',
          muted: '#8E95A3',
        },
        surface: {
          white: '#FFFFFF',
          subtle: '#F7F8FA',
          muted: '#F1F3F6',
        },
      },
    },
  },
  plugins: [],
};
