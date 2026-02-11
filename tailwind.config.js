/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./views/**/*.{js,ts,jsx,tsx}", // Add views folder
        "./*.{js,ts,jsx,tsx}" // Add root files like App.tsx
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#3b82f6', // blue-500
                    light: '#60a5fa', // blue-400
                    dark: '#1d4ed8', // blue-700
                },
                accent: {
                    DEFAULT: '#8b5cf6', // violet-500
                },
                background: {
                    DEFAULT: '#0f172a', // slate-900 (dark mode be default for this app)
                    dark: '#020617', // slate-950
                },
                surface: {
                    dark: '#1e293b', // slate-800
                }
            },
            animation: {
                'float': 'float 6s ease-in-out infinite',
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-20px)' },
                }
            }
        },
    },
    plugins: [],
}
