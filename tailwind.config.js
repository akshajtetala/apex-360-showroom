/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        paddock: {
          950: '#050608',
          900: '#0a0c10',
          850: '#10131a',
          800: '#161a23',
          700: '#212734',
        },
        apex: {
          red: '#ef4444',
          amber: '#f59e0b',
          cyan: '#06b6d4',
        },
      },
    },
  },
  plugins: [],
};
