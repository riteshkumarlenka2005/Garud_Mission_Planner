/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './app/**/*.{js,jsx,ts,tsx}',
        './components/**/*.{js,jsx,ts,tsx}',
        './lib/**/*.{js,jsx,ts,tsx}',
        './hooks/**/*.{js,jsx,ts,tsx}',
        './integrations/**/*.{js,jsx,ts,tsx}',
        './store/**/*.{js,jsx,ts,tsx}',
        './stores/**/*.{js,jsx,ts,tsx}',
        './index.html'
    ],
    theme: {
        extend: {
            fontSize: {
                xs: ['0.75rem', { lineHeight: '1.25', letterSpacing: '0.02em', fontWeight: '400' }],
                sm: ['0.875rem', { lineHeight: '1.3', letterSpacing: '0.03em', fontWeight: '400' }],
                base: ['1rem', { lineHeight: '1.4', letterSpacing: '0.04em', fontWeight: '400' }],
                lg: ['1.125rem', { lineHeight: '1.45', letterSpacing: '0.04em', fontWeight: '500' }],
                xl: ['1.25rem', { lineHeight: '1.5', letterSpacing: '0.05em', fontWeight: '500' }],
                '2xl': ['1.5rem', { lineHeight: '1.55', letterSpacing: '0.05em', fontWeight: '600' }],
                '3xl': ['1.875rem', { lineHeight: '1.6', letterSpacing: '0.06em', fontWeight: '600' }],
                '4xl': ['2.25rem', { lineHeight: '1.65', letterSpacing: '0.07em', fontWeight: '700' }],
                '5xl': ['3rem', { lineHeight: '1.7', letterSpacing: '0.08em', fontWeight: '700' }],
                '6xl': ['3.75rem', { lineHeight: '1.75', letterSpacing: '0.09em', fontWeight: '700' }],
                '7xl': ['4.5rem', { lineHeight: '1.8', letterSpacing: '0.1em', fontWeight: '700' }],
                '8xl': ['6rem', { lineHeight: '1.85', letterSpacing: '0.11em', fontWeight: '700' }],
                '9xl': ['8rem', { lineHeight: '1.9', letterSpacing: '0.12em', fontWeight: '700' }],
            },
            fontFamily: {
                heading: "syne",
                paragraph: "azeret-mono"
            },
            colors: {
                destructive: 'var(--destructive)',
                'destructive-foreground': 'var(--destructive-foreground)',
                'accent-teal': 'var(--accent-teal)',
                'accent-green': 'var(--accent-green)',
                'accent-purple': 'var(--accent-purple)',
                'glass-background': 'var(--glass-background)',
                'glass-border': 'var(--glass-border)',
                background: 'var(--background)',
                secondary: 'var(--secondary)',
                foreground: 'var(--foreground)',
                'secondary-foreground': 'var(--secondary-foreground)',
                'primary-foreground': 'var(--primary-foreground)',
                primary: 'var(--primary)',
                muted: 'var(--muted)',
                'muted-foreground': 'var(--muted-foreground)',
                card: 'var(--card)',
                'card-foreground': 'var(--card-foreground)',
                popover: 'var(--popover)',
                'popover-foreground': 'var(--popover-foreground)',
                border: 'var(--border)',
                input: 'var(--input)',
                ring: 'var(--ring)',
            },
            backgroundColor: {
                'dark-bg': '#0A0A0A',
                'light-bg': '#F5F5F5',
            },
            textColor: {
                'dark-text': '#E0E0E0',
                'light-text': '#1A1A1A',
            },
            backgroundImage: {
                'dark-gradient': 'linear-gradient(135deg, #0A0A0A 0%, #1A1A1A 100%)',
                'light-gradient': 'linear-gradient(135deg, #F5F5F5 0%, #E8E8E8 100%)',
            },
        },
    },
    future: {
        hoverOnlyWhenSupported: true,
    },
    plugins: [require('@tailwindcss/container-queries'), require('@tailwindcss/typography')],
}
