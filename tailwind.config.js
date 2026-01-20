/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'solar-yellow': '#F59E0B',
        'deep-blue': '#1E40AF',
      },
    },
  },
  plugins: [],
}
