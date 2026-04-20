import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';
import animate from 'tailwindcss-animate';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: '1rem' },
    extend: {
      colors: {
        canvas: '#F7F8FB',
        surface: '#FFFFFF',
        grid: '#E2E4EB',
        border: { DEFAULT: '#E4E7EE', strong: '#CDD3DC' },
        text: { primary: '#0F172A', secondary: '#64748B', tertiary: '#94A3B8' },
        primary: { DEFAULT: '#5B4FE0', hover: '#4B3FD1', ring: '#E4E0FB' },
        positive: '#0E9F6E',
        negative: '#E11D48',
        warning: '#F59E0B',
        pastel: {
          flow: '#EDE9FE',
          compute: '#FCE7F3',
          integration: '#DBEAFE',
          model: '#D1FAE5',
          output: '#FEF3C7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['11px', '16px'],
        xs: ['12px', '16px'],
        sm: ['13px', '18px'],
        base: ['14px', '20px'],
        md: ['16px', '24px'],
        lg: ['20px', '28px'],
        xl: ['24px', '32px'],
      },
      boxShadow: {
        card: '0 1px 3px rgb(0 0 0 / 0.04), 0 1px 2px rgb(0 0 0 / 0.06)',
        node: '0 2px 6px rgb(15 23 42 / 0.06), 0 1px 2px rgb(15 23 42 / 0.04)',
        'node-selected': '0 0 0 2px #5B4FE0, 0 4px 16px rgb(91 79 224 / 0.2)',
      },
      borderRadius: { sm: '6px', md: '8px', lg: '10px', xl: '12px' },
    },
  },
  plugins: [forms, animate],
} satisfies Config;
