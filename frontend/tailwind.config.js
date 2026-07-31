/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Unique Turf / Stadium Theme Palette
        pitch: {
          950: '#050C08', // Main ultra-deep obsidian pitch background
          900: '#0B1812', // Deep card background
          850: '#11231A', // Elevated surface card
          800: '#1A3326', // Card hover / border highlight
          700: '#254A38', // Muted borders
          600: '#34664F', // Dark muted green
        },
        neon: {
          volt: '#CCFF00',  // High-energy Electric Volt Lime (Stadium line)
          mint: '#00F5A0',  // Vibrant Neon Mint
          emerald: '#10B981', // Rich Pitch Emerald
          cyan: '#00E5FF',  // Floodlight Blue
          amber: '#FFB800', // Arena Gold
        },
        primary: {
          50: '#e6fff5',
          100: '#b3ffe0',
          200: '#80ffcc',
          300: '#4dffb8',
          400: '#00f5a0', // Neon mint
          500: '#10b981', // Pitch Emerald
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        'neon-mint': '0 0 25px -5px rgba(0, 245, 160, 0.4)',
        'neon-volt': '0 0 25px -5px rgba(204, 255, 0, 0.4)',
        'neon-cyan': '0 0 25px -5px rgba(0, 229, 255, 0.3)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
