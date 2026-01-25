import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    '*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
        'neon-pink': '#FF6EC7',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      // Design System Spacing - extending Tailwind's default spacing
      spacing: {
        'ds-xs': 'var(--space-1)', // 4px
        'ds-sm': 'var(--space-2)', // 8px
        'ds-md': 'var(--space-3)', // 12px
        'ds-lg': 'var(--space-4)', // 16px
        'ds-xl': 'var(--space-5)', // 20px
        'ds-2xl': 'var(--space-6)', // 24px
        'ds-3xl': 'var(--space-8)', // 32px
        'ds-4xl': 'var(--space-10)', // 40px
        'ds-5xl': 'var(--space-12)', // 48px
        'ds-6xl': 'var(--space-16)', // 64px
      },
      // Design System Typography
      fontSize: {
        'ds-xs': ['var(--text-xs)', { lineHeight: '1.4' }],
        'ds-sm': ['var(--text-sm)', { lineHeight: '1.5' }],
        'ds-base': ['var(--text-base)', { lineHeight: '1.5' }],
        'ds-lg': ['var(--text-lg)', { lineHeight: '1.5' }],
        'ds-xl': ['var(--text-xl)', { lineHeight: '1.4' }],
        'ds-2xl': ['var(--text-2xl)', { lineHeight: '1.3' }],
        'ds-3xl': ['var(--text-3xl)', { lineHeight: '1.2' }],
        'ds-4xl': ['var(--text-4xl)', { lineHeight: '1.1' }],
      },
      // Touch Target Heights
      height: {
        'touch-min': 'var(--touch-target-min)',
        'touch-sm': 'var(--touch-target-sm)',
        'touch-md': 'var(--touch-target-md)',
        'touch-lg': 'var(--touch-target-lg)',
        'touch-xl': 'var(--touch-target-xl)',
      },
      // Min Heights for touch targets
      minHeight: {
        'touch-min': 'var(--touch-target-min)',
        'touch-sm': 'var(--touch-target-sm)',
        'touch-md': 'var(--touch-target-md)',
        'touch-lg': 'var(--touch-target-lg)',
        'touch-xl': 'var(--touch-target-xl)',
      },
      // Animation Durations
      transitionDuration: {
        'ds-fast': 'var(--duration-fast)',
        'ds-normal': 'var(--duration-normal)',
        'ds-slow': 'var(--duration-slow)',
      },
      // Animation Timing Functions
      transitionTimingFunction: {
        'ds-out': 'var(--easing-out)',
        'ds-in': 'var(--easing-in)',
        'ds-in-out': 'var(--easing-in-out)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0',
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: '0',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    function ({ addUtilities }: any) {
      addUtilities({
        '.scrollbar-hide': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
        },
      });
    },
  ],
};
export default config;
