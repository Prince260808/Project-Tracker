/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        bg: {
          primary: '#0d1117',
          secondary: '#161b27',
          tertiary: '#1e2535',
          elevated: '#252d42',
        },
        border: {
          subtle: '#1e2a3e',
          default: '#2a3550',
          strong: '#3a4d6e',
        },
        accent: {
          DEFAULT: '#4f7ef8',
          hover: '#3d6be0',
          muted: 'rgba(79,126,248,0.12)',
        },
        priority: {
          critical: '#f05252',
          high: '#f5a623',
          medium: '#4f7ef8',
          low: '#22d3a4',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        pulseDot: { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.15)' } },
      },
    },
  },
  plugins: [],
}
