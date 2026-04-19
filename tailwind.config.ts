import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      colors: {
        admin: {
          bg: '#0f172a',    // slate-900
          card: '#1e293b',  // slate-800
          accent: '#f97316',// orange-500
          text: '#f8fafc',  // slate-50
          muted: '#94a3b8', // slate-400
        },
        fan: {
          bg: '#0c1445',    // deep navy
          card: '#1a225c',  // lighter navy
          accent: '#00e676',// electric green
          text: '#ffffff',
          muted: '#a3aed0', // soft blue/gray
        },
        emergency: {
          bg: '#dc2626',    // red-600
          text: '#ffffff',
          pulse: '#ef4444',
        }
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      keyframes: {
        pulseAlert: {
          '0%, 100%': { opacity: '1', backgroundColor: '#dc2626' },
          '50%': { opacity: '.8', backgroundColor: '#ef4444' },
        }
      },
      animation: {
        'pulse-alert': 'pulseAlert 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
};
export default config;
