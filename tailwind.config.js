import forms from '@tailwindcss/forms'

// כל הערכים מגיעים מהמשתנים ב-src/styles/globals.css. לא כותבים כאן צבעים או מידות.
const colors = [
  'success',
  'on-success',
  'success-container',
  'on-success-container',
  'warning',
  'on-warning',
  'warning-container',
  'on-warning-container',
  'primary',
  'on-primary',
  'primary-container',
  'on-primary-container',
  'primary-soft',
  'on-primary-soft',
  'secondary',
  'on-secondary',
  'secondary-container',
  'on-secondary-container',
  'tertiary',
  'on-tertiary',
  'tertiary-container',
  'on-tertiary-container',
  'error',
  'on-error',
  'error-container',
  'on-error-container',
  'background',
  'on-background',
  'surface',
  'surface-dim',
  'surface-bright',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
  'on-surface',
  'surface-variant',
  'on-surface-variant',
  'outline',
  'outline-variant',
  'inverse-surface',
  'inverse-on-surface',
  'inverse-primary',
]

// שם הסגנון: [ריווח אותיות, משקל]
const textStyles = {
  'display-lg': ['-0.5px', '700'],
  'display-lg-mobile': ['-0.25px', '700'],
  'headline-lg': ['-0.25px', '700'],
  'headline-md': ['0px', '600'],
  'headline-sm': ['0px', '600'],
  'title-md': ['0px', '600'],
  'body-lg': ['0px', '400'],
  'body-md': ['0px', '400'],
  'label-lg': ['0px', '600'],
  'label-md': ['0px', '600'],
  'label-sm': ['0px', '500'],
  'mono-sm': ['0px', '500'],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: Object.fromEntries(colors.map((name) => [name, `var(--color-${name})`])),
      fontFamily: {
        heading: 'var(--font-heading)',
        body: 'var(--font-body)',
        mono: 'var(--font-mono)',
      },
      fontSize: Object.fromEntries(
        Object.entries(textStyles).map(([name, [letterSpacing, fontWeight]]) => [
          name,
          [`var(--text-${name})`, { lineHeight: `var(--leading-${name})`, letterSpacing, fontWeight }],
        ]),
      ),
      borderRadius: {
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius-default)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
      spacing: {
        xs: 'var(--space-xs)',
        sm: 'var(--space-sm)',
        md: 'var(--space-md)',
        lg: 'var(--space-lg)',
        xl: 'var(--space-xl)',
        section: 'var(--space-section)',
        page: 'var(--space-page)',
      },
      transitionDuration: {
        state: 'var(--duration-state)',
        enter: 'var(--duration-enter)',
      },
    },
  },
  plugins: [forms],
}
