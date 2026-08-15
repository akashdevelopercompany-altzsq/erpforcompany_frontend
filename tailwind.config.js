/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // SEMANTIC NEUMORPHIC THEME
                neu: {
                    bg: 'var(--neu-bg)',
                    surface: 'var(--neu-surface)',
                    'text-main': 'var(--neu-text-main)',
                    'text-muted': 'var(--neu-text-muted)',
                    border: 'var(--neu-border)',
                    accent: 'var(--neu-accent)',
                },

                // Premium Monochrome Glass Palette (Legacy Support)
                'bg-app': '#F8FAFC',
                'bg-app-alt': '#F1F5F9',
                'sidebar-surface': 'rgba(255, 255, 255, 0.7)',
                'border-pro': 'rgba(226, 232, 240, 0.6)',
                'divider-line': 'rgba(148, 163, 184, 0.2)',

                // Orb Colors
                'orb-blue': '#B3CFE5',
                'neon-blue': '#C1E8FF',
                'contact-blue': '#41bce6',

                // Text Colors
                'text-primary': '#0F172A',
                'text-secondary': '#334155',
                'text-muted': '#64748B',

                // Glass & Surfaces
                'glass-surface': 'rgba(255, 255, 255, 0.45)',
                'glass-border': 'rgba(255, 255, 255, 0.5)',

                // Branding / Accents
                'brand-blue': '#0F172A',
                'brand-accent': '#334155',

                // Legacy Map
                'base-deep': '#0F172A',
                'header-main': '#1E293B',
                'white-pure': '#FFFFFF',
                'black-rich': '#000000',

                // DARK THEME TOKENS (Global Maps)
                'dark-app': 'var(--bg-app)',
                'dark-card': 'var(--bg-card)',
                'dark-card-hover': 'var(--bg-card-hover)',
                'dark-surface': 'var(--bg-surface)',
                'dark-surface-hover': 'var(--bg-surface-hover)',
                'dark-border': 'var(--border-card)',
                'dark-border-surface': 'var(--border-surface)',
                'dark-heading': 'var(--text-heading)',
                'dark-body': 'var(--text-body)',
                'dark-muted': 'var(--text-muted)',
            },
            fontFamily: {
                sans: ['Rosmie', 'sans-serif'],
                serif: ['Rosmie', 'serif'],
                mono: ['Rosmie', 'monospace'],
                display: ['Rosmie', 'sans-serif'],
                body: ['Rosmie', 'sans-serif'],
            },
            boxShadow: {
                'neu-flat': 'var(--neu-shadow-flat)',
                'neu-flat-sm': 'var(--neu-shadow-flat-sm)',
                'neu-pressed': 'var(--neu-shadow-pressed)',
                'neu-pressed-sm': 'var(--neu-shadow-pressed-sm)',
                'elevation-low': '0 2px 4px rgba(15, 23, 42, 0.04), 0 0 1px rgba(15, 23, 42, 0.08)',
                'elevation-medium': '0 8px 16px rgba(15, 23, 42, 0.06), 0 2px 4px rgba(15, 23, 42, 0.04)',
                'elevation-high': '0 20px 32px -4px rgba(15, 23, 42, 0.08), 0 8px 16px -4px rgba(15, 23, 42, 0.04)',
            },
            animation: {
                'blob': 'blob 10s infinite',
            },
            keyframes: {
                blob: {
                    '0%': { transform: 'translate(0px, 0px) scale(1)' },
                    '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
                    '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
                    '100%': { transform: 'translate(0px, 0px) scale(1)' },
                }
            }
        },
    },
    plugins: [],
}
