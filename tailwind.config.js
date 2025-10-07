/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Primary brand color
                primary: {
                    50: '#EEF2FF',
                    100: '#E0E7FF',
                    600: '#4F46E5',
                    700: '#4338CA',
                },
            },
            borderRadius: {
                'card': '0.75rem', // 12px
            },
            boxShadow: {
                'card': '0 1px 3px 0 rgb(0 0 0 / 0.1)',
            },
        },
    },
    plugins: [],
}

