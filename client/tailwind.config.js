/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#028090', // teal
        mild: '#22c55e', // green
        moderate: '#f59e0b', // amber
        emergency: '#ef4444', // red
        background: '#f8fafc',
        text: '#1e293b'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
