/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#f8fafc',
        'on-background': '#0f172a',
        surface: '#ffffff',
        'on-surface': '#1e293b',
        'on-surface-variant': '#64748b',
        
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f8fafc',
        'surface-container': '#f1f5f9',
        'surface-container-high': '#e2e8f0',
        'surface-container-highest': '#cbd5e1',
        'surface-border': '#e2e8f0',
        
        outline: '#94a3b8',
        'outline-variant': '#cbd5e1',

        primary: '#0ea5e9',
        'on-primary': '#ffffff',
        'primary-container': '#e0f2fe',
        'on-primary-container': '#0369a1',
        'primary-fixed': '#e0f2fe',
        'on-primary-fixed': '#0284c7',
        'primary-fixed-dim': '#bae6fd',
        
        secondary: '#10b981',
        'on-secondary': '#ffffff',
        'secondary-container': '#d1fae5',
        'on-secondary-container': '#047857',
        'secondary-fixed': '#d1fae5',
        'on-secondary-fixed': '#059669',
        
        tertiary: '#f59e0b',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#fef3c7',
        'on-tertiary-container': '#b45309',
        'tertiary-fixed': '#fef3c7',
        'on-tertiary-fixed': '#d97706',

        error: '#ef4444',
        'on-error': '#ffffff',
        'error-container': '#fee2e2',
        'on-error-container': '#b91c1c',
      },
      fontFamily: {
        display: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '20px',
        '2xl': '28px',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.06)',
        ambient: '0 12px 32px rgba(14, 165, 233, 0.15)',
        glow: '0 0 0 3px rgba(14, 165, 233, 0.15)',
      },
      animation: {
        'fade-in':  'fadeIn 0.35s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'spin-slow':'spin 1.5s linear infinite',
      },
      keyframes: {
        fadeIn:   { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:  { from: { opacity: 0, transform: 'translateY(14px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
      backdropBlur: {
        glass: '12px',
      }
    },
  },
  plugins: [],
};
