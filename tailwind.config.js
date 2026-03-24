/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                cosmos: {
                    950: '#05040f',
                    900: '#0a0818',
                    800: '#110e2a',
                    700: '#1a1540',
                    600: '#241d56',
                },
                aurora: {
                    violet: '#7c3aed',
                    purple: '#9333ea',
                    indigo: '#4f46e5',
                    teal: '#14b8a6',
                    cyan: '#06b6d4',
                    rose: '#f43f5e',
                    amber: '#f59e0b',
                },
            },
            fontFamily: {
                sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
                display: ['Playfair Display', 'Georgia', 'serif'],
            },
            transitionTimingFunction: {
                soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
                spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
            },
            backdropBlur: {
                xs: '2px',
                '4xl': '64px',
            },
            boxShadow: {
                'neon-violet': '0 0 20px rgba(124, 58, 237, 0.4), 0 0 40px rgba(124, 58, 237, 0.2)',
                'neon-teal': '0 0 20px rgba(20, 184, 166, 0.4), 0 0 40px rgba(20, 184, 166, 0.2)',
                'neon-cyan': '0 0 20px rgba(6, 182, 212, 0.4), 0 0 40px rgba(6, 182, 212, 0.2)',
                'depth-sm': '0 8px 24px rgba(0,0,0,0.35)',
                'depth-md': '0 20px 60px rgba(0,0,0,0.45)',
                'depth-lg': '0 32px 80px rgba(0,0,0,0.55)',
                'glass': 'inset 0 1px 0 rgba(255,255,255,0.07), 0 8px 32px rgba(0,0,0,0.35)',
            },
            borderRadius: {
                '4xl': '2rem',
                '5xl': '2.5rem',
            },
            keyframes: {
                fadeUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                fadeScale: {
                    '0%': { opacity: '0', transform: 'scale(0.95)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
                scaleIn3d: {
                    '0%': { opacity: '0', transform: 'scale(0.85) translateY(16px) rotateX(8deg)' },
                    '100%': { opacity: '1', transform: 'scale(1) translateY(0) rotateX(0deg)' },
                },
                blurIn: {
                    '0%': { opacity: '0', filter: 'blur(12px)', transform: 'translateY(6px)' },
                    '100%': { opacity: '1', filter: 'blur(0)', transform: 'translateY(0)' },
                },
                auroraShift: {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
                staggerIn: {
                    '0%': { opacity: '0', transform: 'translateY(12px) scale(0.94)' },
                    '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
                },
                orbitRing: {
                    from: { transform: 'rotate(0deg)' },
                    to: { transform: 'rotate(360deg)' },
                },
                pulseGlow: {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgba(124, 58, 237, 0)' },
                    '50%': { boxShadow: '0 0 0 8px rgba(124, 58, 237, 0.15), 0 0 30px rgba(124, 58, 237, 0.25)' },
                },
            },
            animation: {
                'fade-up': 'fadeUp 600ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                'fade-scale': 'fadeScale 600ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                'scale-3d': 'scaleIn3d 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                'blur-in': 'blurIn 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                'aurora': 'auroraShift 6s ease infinite',
                'stagger-in': 'staggerIn 500ms cubic-bezier(0.22, 1, 0.36, 1) both',
                'orbit': 'orbitRing 3s linear infinite',
                'orbit-rev': 'orbitRing 2s linear infinite reverse',
                'pulse-glow': 'pulseGlow 2.5s ease-in-out infinite',
            },
        },
    },
    plugins: [],
}
