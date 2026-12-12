/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#040b1a',
          bgEnd: '#071530',
          card: 'rgba(10, 22, 48, 0.75)',
          cardSolid: '#0a1630',
          cardHover: 'rgba(14, 29, 64, 0.85)',
          border: 'rgba(25, 211, 230, 0.16)',
          borderSubtle: 'rgba(141, 161, 198, 0.12)',
          muted: '#8da1c6',
          mutedLight: '#b0c2e3',
          text: '#f8fafc',
          
          // Accent colors
          cyan: '#19d3e6',
          red: '#ff3b5c',
          orange: '#ff9f1c',
          yellow: '#ffd23f',
          blue: '#2f80ff',
          green: '#22d98a',
          purple: '#a855f7',
        },
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(25, 211, 230, 0.25)',
        'glow-cyan-sm': '0 0 10px rgba(25, 211, 230, 0.2)',
        'glow-red': '0 0 20px rgba(255, 59, 92, 0.25)',
        'glow-orange': '0 0 20px rgba(255, 159, 28, 0.25)',
        'glow-green': '0 0 20px rgba(34, 217, 138, 0.25)',
        'glow-blue': '0 0 20px rgba(47, 128, 255, 0.25)',
        'glow-purple': '0 0 20px rgba(168, 85, 247, 0.25)',
        'cyber-card': '0 4px 20px -2px rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      borderRadius: {
        'cyber': '12px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { opacity: '0.4' },
          '100%': { opacity: '0.9' },
        },
      },
    },
  },
  plugins: [],
}
