
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        blue: {
          50: '#EFF6FF',
          200: '#BFDBFE',
          600: '#2563EB',
          700: '#1D4ED8',
        },
        green: {
          50: '#F0FDF4',
          600: '#059669',
          700: '#047857',
        },
        yellow: {
          50: '#FEFCE8',
          200: '#FDE68A',
          800: '#92400E',
        },
        red: {
          50: '#FEF2F2',
          300: '#FCA5A5',
          700: '#B91C1C',
        },
        purple: {
          50: '#FAF5FF',
          700: '#7C3AED',
        },
        gray: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          500: '#6B7280',
          600: '#4B5563',
          900: '#111827',
        }
      },
    },
  },
  plugins: [],
}
