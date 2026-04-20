/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      sm: '640px', // tablet
      md: '768px', // tablet landscape
      lg: '1024px', // desktop
      xl: '1280px', // desktop wide
    },
    extend: {
      colors: {
        'bg-base': 'var(--color-bg-base)',
        'bg-card': 'var(--color-bg-card)',
        ink: 'var(--color-ink)',
        'ink-soft': 'var(--color-ink-soft)',
        'ink-muted': 'var(--color-ink-muted)',
        amazonia: {
          dark: 'var(--color-amazonia-dark)',
          mid: 'var(--color-amazonia-mid)',
          light: 'var(--color-amazonia-light)',
          accent: 'var(--color-amazonia-accent)',
        },
        andes: {
          dark: 'var(--color-andes-dark)',
          mid: 'var(--color-andes-mid)',
          light: 'var(--color-andes-light)',
          accent: 'var(--color-andes-accent)',
        },
        caribe: {
          dark: 'var(--color-caribe-dark)',
          mid: 'var(--color-caribe-mid)',
          light: 'var(--color-caribe-light)',
          accent: 'var(--color-caribe-accent)',
        },
        pacifico: {
          dark: 'var(--color-pacifico-dark)',
          mid: 'var(--color-pacifico-mid)',
          light: 'var(--color-pacifico-light)',
          accent: 'var(--color-pacifico-accent)',
        },
        orinoquia: {
          dark: 'var(--color-orinoquia-dark)',
          mid: 'var(--color-orinoquia-mid)',
          light: 'var(--color-orinoquia-light)',
          accent: 'var(--color-orinoquia-accent)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
      },
      fontSize: {
        hero: 'var(--text-hero)',
        h1: 'var(--text-h1)',
        h2: 'var(--text-h2)',
        body: 'var(--text-body)',
        small: 'var(--text-small)',
      },
      spacing: {
        xs: 'var(--space-xs)',
        sm: 'var(--space-sm)',
        md: 'var(--space-md)',
        lg: 'var(--space-lg)',
        xl: 'var(--space-xl)',
        '2xl': 'var(--space-2xl)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
    },
  },
  plugins: [],
}
