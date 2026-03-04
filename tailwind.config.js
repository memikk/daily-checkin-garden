/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                calm: {
                    bg: {
                        light: '#f7f7f7',
                    },
                    card: {
                        light: 'rgba(255, 255, 255, 0.8)',
                    },
                    text: {
                        primary: {
                            light: '#333333',
                        },
                        secondary: {
                            light: '#737373',
                        },
                    },
                    accent: {
                        light: '#8da399',
                    },
                    border: {
                        light: 'rgba(229, 229, 229, 0.5)',
                    },
                },
            },
            fontFamily: {
                sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
            },
            transitionTimingFunction: {
                soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
            },
            keyframes: {
                fadeUp: {
                    '0%': { opacity: '0', transform: 'translateY(8px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                fadeScale: {
                    '0%': { opacity: '0', transform: 'scale(0.97)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
            },
            animation: {
                'fade-up': 'fadeUp 600ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                'fade-scale': 'fadeScale 600ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
            },
        },
    },
    plugins: [],
}
