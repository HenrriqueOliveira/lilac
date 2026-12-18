/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./*.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem',
        md: '3rem',
        lg: '8%',
        xl: '12%',
        '2xl': '15%',
      },
    },
    extend: {
      colors: {
        'brand-purple': '#6F5A8A',
        'brand-lilac': '#D2AFFF',
        'brand-soft': 'rgba(111, 90, 138, 0.1)',
        // Aliases para compatibilidade
        'primary': '#6F5A8A',
        'secondary': '#D2AFFF',
      },
      fontFamily: {
        'brand': ['Darker Grotesque', 'sans-serif'],
        'sans': ['Darker Grotesque', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 12px rgba(111, 90, 138, 0.15)',
        'card-hover': '0 8px 24px rgba(111, 90, 138, 0.25)',
      },
    },
  },
  plugins: [],
}
