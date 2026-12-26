import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        terminal: {
          bg: '#1c1b19',
          text: '#f2eee7',
          green: '#e3c7a7',
          cyan: '#d9b7a0',
          blue: '#c6bbae',
          purple: '#bda99e',
          yellow: '#ead5bc',
          accent: '#e5ac8e',
        },
      },
      fontFamily: {
        mono: ['var(--font-jetbrains-mono)', 'Monaco', 'Courier New', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
