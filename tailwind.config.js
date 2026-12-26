/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        /* Small phones (iPhone SE 1st gen is 320px wide) */
        xs: '400px',
      },
      fontFamily: {
        /* Apple's own face on Apple devices, self-hosted Inter elsewhere; named in index.css */
        display: ['var(--font-display)'],
        sans: ['var(--font-text)'],
      },
      /* z-index scale: nav 40 · floating buttons 30 · cookie banner 50 · sheets/modals 60 · toasts 70 · grain overlay 80 */
      zIndex: {
        float: '30',
        nav: '40',
        banner: '50',
        sheet: '60',
        toast: '70',
        grain: '80',
      },
      fontSize: {
        /* Bumped up from Tailwind defaults — body copy read too small */
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],    /* 13px, small labels */
        sm: ['0.9375rem', { lineHeight: '1.55rem' }],    /* 15px, small print */
        base: ['1.0625rem', { lineHeight: '1.75rem' }],  /* 17px body */
        lg: ['1.1875rem', { lineHeight: '1.9rem' }],     /* 19px */
        xl: ['1.25rem', { lineHeight: '1.85rem' }],      /* 20px lead */
        /* Headings: the system face is drawn larger than a book serif, so these run a step below Tailwind's */
        '2xl': ['1.3125rem', { lineHeight: '1.65rem' }],
        '3xl': ['1.5rem', { lineHeight: '1.8rem' }],
        '4xl': ['1.875rem', { lineHeight: '2.15rem' }],
        '5xl': ['2.375rem', { lineHeight: '2.6rem' }],
        '6xl': ['2.875rem', { lineHeight: '3.1rem' }],
        '7xl': ['3.375rem', { lineHeight: '3.55rem' }],
      },
      colors: {
        /* Sage & Brass palette */
        /* Ink: the warm dark brown all body copy and headings are set in.
           Replaces the near-black forest greens for text only — the greens
           remain for backgrounds, borders and the sage accents.
           700 = 12.2:1 on cream, 900 = 14:1, 500 = 5.0:1 (small print). */
        ink: {
          400: '#9A8470',
          500: '#7A6451',
          600: '#5C4733',
          700: '#43301F',
          800: '#36261A',
          900: '#2C1E13',
          950: '#1F1510',
        },
        forest: {
          50: '#F6F2E2',
          100: '#E9E5CE',
          200: '#CBD0AD',
          300: '#ABB483',
          400: '#85905C',
          500: '#626C45',
          600: '#4B5036',
          700: '#40462D',
          800: '#343A24',
          900: '#262B1A',
          950: '#14170E',
        },
        cream: {
          50: '#FAF5E9',
          100: '#F2EBDA',
          200: '#E8DEC6',
          300: '#DACCA8',
          400: '#CDBB92',
          500: '#B09B72',
        },
        amber: {
          /* One master gold, sampled from the lotus artwork (#C89018).
             400 is the mark; 600/700 are the legible text tints on cream
             (5.4:1 / 7.4:1); 200/300 are the tints that read on dark sections. */
          50: '#FDF7E8',
          100: '#F8EDD2',
          200: '#F0DCA8',
          300: '#E0B04C',
          400: '#C88E27',
          500: '#A87312',
          600: '#7D5510',
          700: '#66450A',
        },
        gold: {
          /* Headings on olive: 5:1 on forest-600 */
          pale: '#F0CB78',
          /* One master gold, sampled from the lotus artwork (#C89018).
             400 is the mark; 600/700 are the legible text tints on cream
             (5.4:1 / 7.4:1); 200/300 are the tints that read on dark sections. */
          50: '#FDF7E8',
          100: '#F8EDD2',
          200: '#F0DCA8',
          300: '#E0B04C',
          400: '#C88E27',
          500: '#A87312',
          600: '#7D5510',
          700: '#66450A',
        },
        lotus: {
          /* One master gold, sampled from the lotus artwork (#C89018).
             400 is the mark; 600/700 are the legible text tints on cream
             (5.4:1 / 7.4:1); 200/300 are the tints that read on dark sections. */
          50: '#FDF7E8',
          100: '#F8EDD2',
          200: '#F0DCA8',
          300: '#E0B04C',
          400: '#C88E27',
          500: '#A87312',
          600: '#7D5510',
          700: '#66450A',
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        /* Soft, even corners, so glass reads as glass. Buttons and chips stay fully round. */
        DEFAULT: '20px',
        '3xl': '26px',
        '2xl': '16px',
        xl: '12px',
        lg: '10px',
        md: '8px',
        sm: '6px',
        xs: '4px',
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        glow: "0 0 40px -8px rgb(60 69 45 / 0.25)",
        "glow-amber": "0 0 40px -8px rgb(196 132 62 / 0.3)",
        /* Shadows tinted with the forest hue, never pure black */
        soft: "0 1px 2px rgb(30 34 21 / 0.04), 0 8px 24px -12px rgb(30 34 21 / 0.12)",
        lift: "0 2px 4px rgb(30 34 21 / 0.04), 0 24px 48px -20px rgb(30 34 21 / 0.28)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
