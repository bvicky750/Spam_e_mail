/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FFFFFF',
        acid: {
          DEFAULT: '#FAFF38',
          hover: '#EDF21E',
          soft: '#FEFFB8',
        },
        brand: {
          DEFAULT: '#0A0A0A',
          hover: '#222222',
          soft: '#FAFF38',
          muted: '#F0F52B',
        },
        skyaccent: {
          DEFAULT: '#0A0A0A',
          soft: '#F3F3F1',
        },
        ham: {
          DEFAULT: '#0D9B5E',
          soft: '#E7F9F0',
          dark: '#086D42',
        },
        spam: {
          DEFAULT: '#E61E32',
          soft: '#FFF0F1',
          dark: '#B31222',
        },
        ink: {
          DEFAULT: '#0A0A0A',
          secondary: '#525252',
          muted: '#7A7A7A',
        },
        line: '#E0E0DC',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: 'none',
        cardHover: '5px 5px 0px #0A0A0A',
        brutal: '4px 4px 0px #0A0A0A',
        brutalSm: '3px 3px 0px #0A0A0A',
        brutalAcid: '4px 4px 0px #FAFF38',
        popover: '6px 6px 0px #0A0A0A',
        button: '3px 3px 0px #0A0A0A',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-in-right': 'slideInRight 200ms cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.6s infinite linear',
      },
    },
  },
  plugins: [],
};
