/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: '#d9ead3', // page base
        surface: '#f7f5ef', // warm off-white for cards
        surface2: '#d8b9a4', // warmer bar/rail background
        primary: '#d96e1f', // rich orange
        secondary: '#3f7b2f', // deep leaf green
        accent: '#3271c2', // butterfly wing blue spots
        warning: '#e4b04c', // optional highlight
        muted: '#4a3a32', // warm brown/black for text/icons
        border: '#c7d3c2', // soft neutral for dividers

        surface2: '#d8b9a4',
      },
    },
  },
  plugins: [],

// bg (page base): #d9ead3 — light leaf green (your current background)
};
