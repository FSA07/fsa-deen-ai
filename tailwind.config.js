/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      // Define a custom font for Arabic text.
      fontFamily: {
        'arabic-font': ['"Amiri"', '"Noto Naskh Arabic"', 'serif'],
      },
    },
  },
  plugins: [],
}
