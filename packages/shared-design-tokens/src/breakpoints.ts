// Breakpoint tokens for AlgoVerse design system

export const breakpoints = {
  // Breakpoint values (in pixels)
  values: {
    xs: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
    '3xl': 1920,
  },

  // Media query strings
  mediaQuery: {
    xs: '(min-width: 0px)',
    sm: '(min-width: 640px)',
    md: '(min-width: 768px)',
    lg: '(min-width: 1024px)',
    xl: '(min-width: 1280px)',
    '2xl': '(min-width: 1536px)',
    '3xl': '(min-width: 1920px)',
  },

  // Max-width media queries
  maxWidth: {
    xs: '(max-width: 639px)',
    sm: '(max-width: 767px)',
    md: '(max-width: 1023px)',
    lg: '(max-width: 1279px)',
    xl: '(max-width: 1535px)',
    '2xl': '(max-width: 1919px)',
  },

  // Breakpoint ranges
  range: {
    xs: { min: 0, max: 639 },
    sm: { min: 640, max: 767 },
    md: { min: 768, max: 1023 },
    lg: { min: 1024, max: 1279 },
    xl: { min: 1280, max: 1535 },
    '2xl': { min: 1536, max: 1919 },
    '3xl': { min: 1920, max: Infinity },
  },

  // Container max widths
  container: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1440px',
    '3xl': '1600px',
  },

  // Semantic breakpoints for common use cases
  semantic: {
    mobile: 'sm',
    tablet: 'md',
    desktop: 'lg',
    wide: 'xl',
    ultraWide: '2xl',
    // Touch-friendly breakpoints
    touch: 'md',
    // Landscape mobile
    landscapeMobile: '(max-width: 896px) and (orientation: landscape)',
    // Print
    print: 'print',
  },
} as const;

export type Breakpoints = typeof breakpoints;
export type BreakpointKey = keyof typeof breakpoints.values;
export type MediaQueryKey = keyof typeof breakpoints.mediaQuery;
