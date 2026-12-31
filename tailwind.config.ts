import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'var(--font-anek-devanagari)',
          'var(--font-anek-latin)',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Noto Sans Devanagari',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          DEFAULT: 'var(--store-color)',
          dark: 'var(--store-color-dark)',
          soft: 'var(--store-color-soft)',
          border: 'var(--store-color-border)',
          ink: 'var(--store-color-ink)',
        },
        paper: {
          DEFAULT: '#FAF9F5',
          line: '#DCD8CE',
        },
      },
      minHeight: {
        tap: '44px',
      },
      minWidth: {
        tap: '44px',
      },
    },
  },
  plugins: [],
};

export default config;
