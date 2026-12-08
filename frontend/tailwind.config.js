/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f5f6fb',
        ink: '#0b0b14',
        line: '#e8e9f3',
        accent: {
          DEFAULT: '#4f46e5',
          soft: '#eef1ff',
          muted: '#c7cbf7',
          dark: '#3730a3',
        },
        mint: '#10b981',
        rose: '#f43f5e',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,.04), 0 12px 32px -14px rgba(16,24,40,.14)',
        'card-hover': '0 20px 48px -18px rgba(16,24,40,.24)',
        glow: '0 0 0 1px rgba(79,70,229,.12), 0 18px 42px -18px rgba(79,70,229,.5)',
      },
      backgroundImage: {
        'accent-gradient': 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 55%, #a855f7 100%)',
        'mesh': 'radial-gradient(60% 55% at 12% 4%, rgba(99,102,241,.16), transparent 62%), radial-gradient(50% 45% at 92% 0%, rgba(168,85,247,.12), transparent 60%), radial-gradient(45% 40% at 78% 92%, rgba(56,189,248,.10), transparent 60%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '200% 50%' },
        },
      },
      animation: {
        'fade-up': 'fade-up .5s cubic-bezier(.22,1,.36,1) both',
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 6s linear infinite',
      },
    },
  },
  plugins: [],
};
