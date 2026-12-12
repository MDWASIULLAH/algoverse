// Border radius tokens for AlgoVerse design system

export const borderRadius = {
  // Base radius values
  none: '0',
  xs: '0.125rem',   // 2px
  sm: '0.25rem',    // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  '3xl': '1.5rem',  // 24px
  full: '9999px',   // Fully rounded

  // Semantic radius aliases
  semantic: {
    // Button radius
    button: {
      sm: '0.25rem',    // 4px
      md: '0.375rem',   // 6px
      lg: '0.5rem',     // 8px
      full: '9999px',   // Pill
    },

    // Input radius
    input: {
      sm: '0.25rem',    // 4px
      md: '0.375rem',   // 6px
      lg: '0.5rem',     // 8px
    },

    // Card radius
    card: {
      sm: '0.375rem',   // 6px
      md: '0.5rem',     // 8px
      lg: '0.75rem',    // 12px
      xl: '1rem',       // 16px
    },

    // Modal/Dialog radius
    modal: {
      md: '0.5rem',     // 8px
      lg: '0.75rem',    // 12px
      xl: '1rem',       // 16px
    },

    // Badge/Tag radius
    badge: {
      sm: '0.25rem',    // 4px
      md: '0.375rem',   // 6px
      full: '9999px',   // Pill
    },

    // Avatar radius
    avatar: {
      sm: '0.25rem',    // 4px
      md: '0.5rem',     // 8px
      lg: '0.75rem',    // 12px
      full: '9999px',   // Circle
    },

    // Tooltip radius
    tooltip: '0.375rem', // 6px

    // Dropdown/Popover radius
    dropdown: '0.5rem',  // 8px
    popover: '0.75rem',  // 12px
  },
} as const;

export type BorderRadius = typeof borderRadius;
export type BorderRadiusKey = keyof typeof borderRadius;
export type SemanticBorderRadius = typeof borderRadius.semantic;
