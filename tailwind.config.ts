import type { Config } from 'tailwindcss';
export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#111111', gold: '#C8A96B', ivory: '#F8F6F0', alert: '#D62828' },
      fontFamily: { display: ['var(--font-display)', 'serif'], sans: ['var(--font-sans)', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
} satisfies Config;
