/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        'turquesa': '#0038FF',
        'violeta': '#0038FF',
        'rojo': '#E60012',
        'naranja': '#E60012',
        'verde': '#00B140',
        'amarillo': '#FFCC00'
      }
    }
  },
  plugins: []
}
