/**
 * AlgoVerse Design Tokens - Border Radius, Shadows, Transitions, Z-Index, Breakpoints
 */

// Border Radius
export const borderRadius = {
  none: '0rem',
  xs: '0.125rem',   // 2px
  sm: '0.25rem',    // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  '3xl': '1.5rem',  // 24px
  full: '9999px',
} as const;

// Semantic border radius
export const semanticBorderRadius = {
  button: borderRadius.md,
  input: borderRadius.md,
  card: borderRadius.lg,
  modal: borderRadius.xl,
  tooltip: borderRadius.sm,
  badge: borderRadius.full,
  avatar: borderRadius.full,
  dropdown: borderRadius.md,
  tooltipArrow: borderRadius.xs,
} as const;

// Shadows
export const shadows = {
  // Elevation levels (Material-inspired)
  elevation: {
    0: 'none',
    1: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    2: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    3: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    4: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    5: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },
  // Component-specific shadows
  component: {
    card: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    cardHover: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    dropdown: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    modal: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    tooltip: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    popover: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    floating: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  },
  // Focus shadows
  focus: {
    default: '0 0 0 2px rgb(59 130 246 / 0.5)',
    error: '0 0 0 2px rgb(239 68 68 / 0.5)',
    success: '0 0 0 2px rgb(34 197 94 / 0.5)',
    warning: '0 0 0 2px rgb(245 158 11 / 0.5)',
  },
  // Inner shadows
  inset: {
    default: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    input: 'inset 0 1px 2px 0 rgb(0 0 0 / 0.05)',
  },
} as const;

// Transitions
export const transitions = {
  // Duration
  duration: {
    instant: '0ms',
    fast: '100ms',
    normal: '150ms',
    slow: '200ms',
    slower: '300ms',
    slowest: '500ms',
  },
  // Easing
  easing: {
    linear: 'linear',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },
  // Presets
  preset: {
    fast: 'all 100ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: 'all 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
    colors: 'color 150ms cubic-bezier(0.4, 0, 0.2, 1), background-color 150ms cubic-bezier(0.4, 0, 0.2, 1), border-color 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    opacity: 'opacity 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    transform: 'transform 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    shadow: 'box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    all: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

// Z-Index Scale
export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 100,
  sticky: 200,
  fixed: 300,
  modalBackdrop: 400,
  modal: 500,
  popover: 600,
  tooltip: 700,
  toast: 800,
  loading: 900,
  max: 9999,
} as const;

// Breakpoints (mobile-first)
export const breakpoints = {
  // Values in px
  values: {
    xs: 0,
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  },
  // Media queries
  mediaQuery: {
    xs: '@media (min-width: 0px)',
    sm: '@media (min-width: 640px)',
    md: '@media (min-width: 768px)',
    lg: '@media (min-width: 1024px)',
    xl: '@media (min-width: 1280px)',
    '2xl': '@media (min-width: 1536px)',
  },
  // Down (max-width)
  down: {
    sm: '@media (max-width: 639px)',
    md: '@media (max-width: 767px)',
    lg: '@media (max-width: 1023px)',
    xl: '@media (max-width: 1279px)',
    '2xl': '@media (max-width: 1535px)',
  },
  // Between
  between: {
    smMd: '@media (min-width: 640px) and (max-width: 767px)',
    mdLg: '@media (min-width: 768px) and (max-width: 1023px)',
    lgXl: '@media (min-width: 1024px) and (max-width: 1279px)',
    xl2xl: '@media (min-width: 1280px) and (max-width: 1535px)',
  },
} as const;

// Container widths
export const container = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
  full: '100%',
} as const;

export type BorderRadius = typeof borderRadius;
export type BorderRadiusKey = keyof typeof borderRadius;
export type SemanticBorderRadius = typeof semanticBorderRadius;
export type Shadows = typeof shadows;
export type ShadowKey = keyof typeof shadows.elevation;
export type Transitions = typeof transitions;
export type TransitionDuration = keyof typeof transitions.duration;
export type TransitionEasing = keyof typeof transitions.easing;
export type TransitionPreset = keyof typeof transitions.preset;
export type ZIndex = typeof zIndex;
export type ZIndexKey = keyof typeof zIndex;
export type Breakpoints = typeof breakpoints;
export type BreakpointKey = keyof typeof breakpoints.values;
export type Container = typeof container;
