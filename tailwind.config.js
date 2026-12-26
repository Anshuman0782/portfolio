/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Archivo', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: { DEFAULT: '#0A0A0B', 2: '#111113', 3: '#18181B' },
        bone: { DEFAULT: '#EDE8DF', dim: '#BDB7AC' },
        mute: '#8A857D',
        signal: { DEFAULT: '#FF4D1F', soft: '#FF7A55' },
        ice: '#A9B8FF',
        line: 'rgba(237,232,223,0.12)',
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(0.16, 1, 0.3, 1)',
        quart: 'cubic-bezier(0.76, 0, 0.24, 1)',
      },
      letterSpacing: { tightest: '-0.06em' },
    },
  },
  plugins: [],
}
