/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        gothic: {
          950: '#0a0510',
          900: '#120a1f',
          800: '#1a0f2e',
          700: '#251540',
          600: '#351d5c',
          500: '#4a2a80',
          400: '#6b3fa0',
          300: '#8b5cf6',
        },
        neon: {
          green: '#39ff14',
          500: '#39ff14',
          400: '#5eff4a',
          300: '#8aff7a',
          600: '#2de10d',
          700: '#22b80a',
        },
        blood: {
          red: '#dc143c',
          500: '#dc143c',
          400: '#e83a5e',
          300: '#f06a87',
          600: '#b81032',
          700: '#900c27',
        },
        gold: {
          500: '#ffd700',
          400: '#ffe23d',
          600: '#e6c200',
        }
      },
      fontFamily: {
        gothic: ['"Cinzel"', 'serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #39ff14, 0 0 10px #39ff14' },
          '100%': { boxShadow: '0 0 20px #39ff14, 0 0 30px #39ff14, 0 0 40px #39ff14' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      boxShadow: {
        'neon-green': '0 0 10px #39ff14, 0 0 20px rgba(57, 255, 20, 0.5)',
        'neon-red': '0 0 10px #dc143c, 0 0 20px rgba(220, 20, 60, 0.5)',
        'neon-purple': '0 0 10px #8b5cf6, 0 0 20px rgba(139, 92, 246, 0.5)',
      }
    },
  },
  plugins: [],
};
