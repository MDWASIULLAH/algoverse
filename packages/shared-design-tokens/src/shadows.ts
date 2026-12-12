// Shadow tokens for AlgoVerse design system
// Elevation-based shadow system

export const shadows = {
  // Elevation levels (Material Design inspired)
  elevation: {
    0: 'none',
    1: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    2: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    3: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    4: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    5: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    6: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    7: '0 35px 60px -15px rgb(0 0 0 / 0.3)',
    8: '0 45px 70px -18px rgb(0 0 0 / 0.35)',
    9: '0 55px 80px -20px rgb(0 0 0 / 0.4)',
    10: '0 65px 90px -22px rgb(0 0 0 / 0.45)',
  },

  // Semantic shadows
  semantic: {
    // Card shadows
    card: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    cardHover: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    cardElevated: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',

    // Modal/Dialog shadows
    modal: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    modalLarge: '0 35px 60px -15px rgb(0 0 0 / 0.3)',

    // Dropdown/Popover shadows
    dropdown: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    popover: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',

    // Tooltip shadows
    tooltip: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',

    // Focus shadows (for accessibility)
    focus: '0 0 0 3px rgb(59 77 255 / 0.4)',
    focusError: '0 0 0 3px rgb(239 68 68 / 0.4)',
    focusSuccess: '0 0 0 3px rgb(16 185 129 / 0.4)',

    // Inner shadows
    inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
    innerStrong: 'inset 0 4px 8px 0 rgb(0 0 0 / 0.1)',

    // Colored shadows (for brand elements)
    primary: '0 4px 14px 0 rgb(59 77 255 / 0.4)',
    primaryHover: '0 6px 20px 0 rgb(59 77 255 / 0.5)',
    accent: '0 4px 14px 0 rgb(255 107 0 / 0.4)',
    success: '0 4px 14px 0 rgb(16 185 129 / 0.4)',
    warning: '0 4px 14px 0 rgb(245 158 11 / 0.4)',
    error: '0 4px 14px 0 rgb(239 68 68 / 0.4)',
  },

  // Dark theme shadows (stronger due to dark background)
  dark: {
    elevation: {
      0: 'none',
      1: '0 1px 2px 0 rgb(0 0 0 / 0.3)',
      2: '0 1px 3px 0 rgb(0 0 0 / 0.4), 0 1px 2px -1px rgb(0 0 0 / 0.4)',
      3: '0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.3)',
      4: '0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.3)',
      5: '0 20px 25px -5px rgb(0 0 0 / 0.5), 0 8px 10px -6px rgb(0 0 0 / 0.4)',
      6: '0 25px 50px -12px rgb(0 0 0 / 0.6)',
      7: '0 35px 60px -15px rgb(0 0 0 / 0.65)',
      8: '0 45px 70px -18px rgb(0 0 0 / 0.7)',
      9: '0 55px 80px -20px rgb(0 0 0 / 0.75)',
      10: '0 65px 90px -22px rgb(0 0 0 / 0.8)',
    },
    semantic: {
      card: '0 1px 3px 0 rgb(0 0 0 / 0.4), 0 1px 2px -1px rgb(0 0 0 / 0.4)',
      cardHover: '0 10px 15px -3px rgb(0 0 0 / 0.5), 0 4px 6px -4px rgb(0 0 0 / 0.4)',
      cardElevated: '0 20px 25px -5px rgb(0 0 0 / 0.6), 0 8px 10px -6px rgb(0 0 0 / 0.5)',
      modal: '0 25px 50px -12px rgb(0 0 0 / 0.7)',
      modalLarge: '0 35px 60px -15px rgb(0 0 0 / 0.75)',
      dropdown: '0 10px 15px -3px rgb(0 0 0 / 0.5), 0 4px 6px -4px rgb(0 0 0 / 0.4)',
      popover: '0 20px 25px -5px rgb(0 0 0 / 0.6), 0 8px 10px -6px rgb(0 0 0 / 0.5)',
      tooltip: '0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.3)',
      focus: '0 0 0 3px rgb(92 114 255 / 0.5)',
      focusError: '0 0 0 3px rgb(248 113 113 / 0.5)',
      focusSuccess: '0 0 0 3px rgb(52 211 153 / 0.5)',
      inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.3)',
      innerStrong: 'inset 0 4px 8px 0 rgb(0 0 0 / 0.4)',
      primary: '0 4px 14px 0 rgb(92 114 255 / 0.5)',
      primaryHover: '0 6px 20px 0 rgb(92 114 255 / 0.6)',
      accent: '0 4px 14px 0 rgb(255 143 59 / 0.5)',
      success: '0 4px 14px 0 rgb(52 211 153 / 0.5)',
      warning: '0 4px 14px 0 rgb(250 176 47 / 0.5)',
      error: '0 4px 14px 0 rgb(248 113 113 / 0.5)',
    },
  },
} as const;

export type Shadows = typeof shadows;
export type ElevationLevel = keyof typeof shadows.elevation;
export type SemanticShadow = keyof typeof shadows.semantic;
