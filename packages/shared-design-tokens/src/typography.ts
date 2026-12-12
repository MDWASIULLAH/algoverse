/**
 * AlgoVerse Design Tokens - Typography
 * Font families, sizes, weights, line heights, and letter spacing
 */

export const typography = {
  // Font families
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
    mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', 'monospace'],
    display: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
  } as const,

  // Font weights
  fontWeight: {
    thin: 100,
    extralight: 200,
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  } as const,

  // Font sizes (rem-based, 1rem = 16px)
  fontSize: {
    xs: '0.75rem',      // 12px
    sm: '0.875rem',     // 14px
    base: '1rem',       // 16px
    lg: '1.125rem',     // 18px
    xl: '1.25rem',      // 20px
    '2xl': '1.5rem',    // 24px
    '3xl': '1.875rem',  // 30px
    '4xl': '2.25rem',   // 36px
    '5xl': '3rem',      // 48px
    '6xl': '3.75rem',   // 60px
    '7xl': '4.5rem',    // 72px
    '8xl': '6rem',      // 96px
    '9xl': '8rem',      // 128px
  } as const,

  // Line heights
  lineHeight: {
    none: 1,
    tight: 1.1,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  } as const,

  // Letter spacing
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  } as const,

  // Text styles (composable presets)
  textStyles: {
    // Display styles
    display: {
      large: {
        fontFamily: 'display',
        fontWeight: 'bold',
        fontSize: '4xl',
        lineHeight: 'tight',
        letterSpacing: 'tight',
      },
      medium: {
        fontFamily: 'display',
        fontWeight: 'bold',
        fontSize: '3xl',
        lineHeight: 'tight',
        letterSpacing: 'tight',
      },
      small: {
        fontFamily: 'display',
        fontWeight: 'semibold',
        fontSize: '2xl',
        lineHeight: 'snug',
        letterSpacing: 'normal',
      },
    },
    // Heading styles
    heading: {
      h1: {
        fontFamily: 'sans',
        fontWeight: 'bold',
        fontSize: '3xl',
        lineHeight: 'tight',
        letterSpacing: 'tight',
      },
      h2: {
        fontFamily: 'sans',
        fontWeight: 'bold',
        fontSize: '2xl',
        lineHeight: 'snug',
        letterSpacing: 'normal',
      },
      h3: {
        fontFamily: 'sans',
        fontWeight: 'semibold',
        fontSize: 'xl',
        lineHeight: 'snug',
        letterSpacing: 'normal',
      },
      h4: {
        fontFamily: 'sans',
        fontWeight: 'semibold',
        fontSize: 'lg',
        lineHeight: 'normal',
        letterSpacing: 'normal',
      },
      h5: {
        fontFamily: 'sans',
        fontWeight: 'medium',
        fontSize: 'base',
        lineHeight: 'normal',
        letterSpacing: 'normal',
      },
      h6: {
        fontFamily: 'sans',
        fontWeight: 'medium',
        fontSize: 'sm',
        lineHeight: 'normal',
        letterSpacing: 'wide',
      },
    },
    // Body styles
    body: {
      large: {
        fontFamily: 'sans',
        fontWeight: 'normal',
        fontSize: 'lg',
        lineHeight: 'relaxed',
        letterSpacing: 'normal',
      },
      base: {
        fontFamily: 'sans',
        fontWeight: 'normal',
        fontSize: 'base',
        lineHeight: 'normal',
        letterSpacing: 'normal',
      },
      small: {
        fontFamily: 'sans',
        fontWeight: 'normal',
        fontSize: 'sm',
        lineHeight: 'normal',
        letterSpacing: 'normal',
      },
      xs: {
        fontFamily: 'sans',
        fontWeight: 'normal',
        fontSize: 'xs',
        lineHeight: 'normal',
        letterSpacing: 'normal',
      },
    },
    // Label styles
    label: {
      large: {
        fontFamily: 'sans',
        fontWeight: 'medium',
        fontSize: 'base',
        lineHeight: 'normal',
        letterSpacing: 'wide',
      },
      base: {
        fontFamily: 'sans',
        fontWeight: 'medium',
        fontSize: 'sm',
        lineHeight: 'normal',
        letterSpacing: 'wide',
      },
      small: {
        fontFamily: 'sans',
        fontWeight: 'medium',
        fontSize: 'xs',
        lineHeight: 'normal',
        letterSpacing: 'wider',
      },
    },
    // Code styles
    code: {
      xs: {
        fontFamily: 'mono',
        fontWeight: 'normal',
        fontSize: 'xs',
        lineHeight: 'normal',
        letterSpacing: 'normal',
      },
      sm: {
        fontFamily: 'mono',
        fontWeight: 'normal',
        fontSize: 'sm',
        lineHeight: 'normal',
        letterSpacing: 'normal',
      },
      base: {
        fontFamily: 'mono',
        fontWeight: 'normal',
        fontSize: 'base',
        lineHeight: 'relaxed',
        letterSpacing: 'normal',
      },
      lg: {
        fontFamily: 'mono',
        fontWeight: 'normal',
        fontSize: 'lg',
        lineHeight: 'relaxed',
        letterSpacing: 'normal',
      },
    },
    // Button styles
    button: {
      large: {
        fontFamily: 'sans',
        fontWeight: 'semibold',
        fontSize: 'base',
        lineHeight: 'normal',
        letterSpacing: 'wide',
      },
      base: {
        fontFamily: 'sans',
        fontWeight: 'semibold',
        fontSize: 'sm',
        lineHeight: 'normal',
        letterSpacing: 'wide',
      },
      small: {
        fontFamily: 'sans',
        fontWeight: 'semibold',
        fontSize: 'xs',
        lineHeight: 'normal',
        letterSpacing: 'wider',
      },
    },
  } as const,
} as const;

export type Typography = typeof typography;
export type FontFamily = keyof typeof typography.fontFamily;
export type FontWeight = keyof typeof typography.fontWeight;
export type FontSize = keyof typeof typography.fontSize;
export type LineHeight = keyof typeof typography.lineHeight;
export type LetterSpacing = keyof typeof typography.letterSpacing;
export type TextStyleCategory = keyof typeof typography.textStyles;
