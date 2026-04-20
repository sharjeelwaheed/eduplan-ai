/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        neon: {
          50:  '#f0fff8',
          100: '#ccffe9',
          200: '#99ffd3',
          300: '#52ffb0',
          400: '#00ff88',
          500: '#00e876',
          600: '#00c45f',
          700: '#009948',
          800: '#007036',
          900: '#004d24',
        },
        dark: {
          900: '#020810',
          800: '#060e1a',
          700: '#0a1628',
          600: '#0f1f38',
          500: '#152848',
          400: '#1e3a5f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':     'fadeIn 0.5s ease-out',
        'slide-up':    'slideUp 0.6s cubic-bezier(0.16,1,0.3,1)',
        'orb-spin':    'orbSpin 8s linear infinite',
        'orb-pulse':   'orbPulse 3s ease-in-out infinite',
        'glow-pulse':  'glowPulse 2s ease-in-out infinite',
        shimmer:       'shimmer 2s linear infinite',
        'float':       'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: 0 },                  to: { opacity: 1 } },
        slideUp:   { from: { opacity: 0, transform: 'translateY(32px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        orbSpin:   { from: { transform: 'rotate(0deg)' },   to: { transform: 'rotate(360deg)' } },
        orbPulse:  {
          '0%,100%': { transform: 'scale(1)',   opacity: '0.9' },
          '50%':     { transform: 'scale(1.08)', opacity: '1' },
        },
        glowPulse: {
          '0%,100%': { boxShadow: '0 0 20px #00ff8844, 0 0 40px #00ff8822' },
          '50%':     { boxShadow: '0 0 40px #00ff8888, 0 0 80px #00ff8844' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-12px)' },
        },
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}
