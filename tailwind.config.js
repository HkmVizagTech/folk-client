/** @type {import('tailwindcss').Config} */

import plugin from 'tailwindcss/plugin';
import { THEMES, DEFAULT_THEME, themeVars } from './src/theme/palettes.js';

// FOLK Vizag design tokens: warm, ISKCON-style.
// Brand colours are CSS variables defined per theme in src/theme/palettes.js, so
// a theme switch recolours every screen. Token names are kept from earlier
// themes (navy, ink, marigold, ...): "navy" is the primary colour, "saffron"
// the highlight, "marigold" the gold. The logo keeps its own colours.
const v = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

const navy = {
  50: v('navy-50'), 100: v('navy-100'), 200: v('navy-200'), 300: v('navy-300'), 400: v('navy-400'),
  500: v('navy-500'), 600: v('navy-600'), 700: v('navy-700'), 800: v('navy-800'), 900: v('navy-900'),
  DEFAULT: v('navy-700'),
};

const saffron = {
  light: v('saffron-light'),
  DEFAULT: v('saffron'),
  dark: v('saffron-dark'),
  50: v('saffron-50'),
  100: v('saffron-100'),
  600: v('saffron-dark'),
};

const marigold = {
  light: v('marigold-light'),
  DEFAULT: v('marigold'),
  dark: v('marigold-dark'),
};

// Fresh accents shared by every theme: used sparingly, as tints and small icon
// chips, never as large fills. Coral is soft, not orange.
const leaf = {
  DEFAULT: '#5E8C6E',
  dark: '#3E6B50',
  50: '#EAF3EC',
  100: '#D6E7DB',
};

const coral = {
  DEFAULT: '#D9786A',
  dark: '#B04F41',
  50: '#FCEEEA',
  100: '#F7D9D2',
};

// Writes the variables for every theme: the default on :root, each theme under [data-theme].
const themes = plugin(({ addBase }) => {
  const base = { ':root': themeVars(THEMES[DEFAULT_THEME]) };
  Object.entries(THEMES).forEach(([name, t]) => { base[`[data-theme="${name}"]`] = themeVars(t); });
  addBase(base);
});

export default {
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '480px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      colors: {
        ink: {
          DEFAULT: '#2B1F17', // warm brown-black text
          soft: '#3D2E24',
          muted: '#6E5E52',
        },
        navy,
        saffron,
        marigold,
        leaf,
        coral,
        sand: v('sand'),
        blush: v('blush'),
        sage: v('sage'),
        night: { DEFAULT: '#1B1013', soft: '#26171B', line: 'rgba(255,255,255,0.08)' },
        paper: {
          DEFAULT: v('paper'), // warm cream
          dark: v('paper-dark'),
        },
        line: v('line'),
        // Legacy names, re-pointed:
        gold: marigold,
        cream: {
          DEFAULT: v('paper'),
          dark: v('sand'),
        },
        celestial: {
          light: navy[100],
          DEFAULT: navy[500],
          dark: navy[700],
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Poppins', 'system-ui', 'sans-serif'],
        display: ['var(--font-sans)', 'Poppins', 'system-ui', 'sans-serif'],
        // Legacy families resolve to the new faces.
        inter: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        poppins: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        cinzel: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        playfair: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(43,31,23,0.06), 0 1px 1px rgba(43,31,23,0.04)',
        'premium': '0 1px 3px rgba(43,31,23,0.08), 0 1px 2px rgba(43,31,23,0.05)',
        'premium-xl': '0 10px 30px -12px rgba(43,31,23,0.22)',
        'card': '0 1px 2px rgba(43,31,23,0.04), 0 4px 14px -8px rgba(43,31,23,0.10)',
        'premium-2xl': '0 24px 56px -20px rgba(43,31,23,0.35)',
      },
      letterSpacing: {
        label: '0.08em',
      },
      keyframes: {
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
        'sheet-up': { from: { transform: 'translateY(24px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
        'pop-in': { from: { transform: 'translateY(8px) scale(.97)', opacity: 0 }, to: { transform: 'translateY(0) scale(1)', opacity: 1 } },
      },
      animation: {
        'fade-in': 'fade-in 180ms ease-out',
        'sheet-up': 'sheet-up 260ms cubic-bezier(.16,1,.3,1)',
        'pop-in': 'pop-in 220ms cubic-bezier(.16,1,.3,1)',
      },
    },
  },
  plugins: [themes],
}
