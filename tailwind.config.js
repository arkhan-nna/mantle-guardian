/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#ff6b2b',
          light: '#ff8f5e',
          dark: '#e55a1b',
          glow: 'rgba(255,107,43,0.15)',
        },
        danger: '#ef4444',
        safe: '#22c55e',
        warn: '#eab308',
        surface: {
          DEFAULT: '#111318',
          card: '#171b22',
          raised: '#1e232c',
          border: '#262d3a',
          hover: '#2a3240',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
