// Z-index tokens for AlgoVerse design system
// Organized layering system to prevent z-index conflicts

export const zIndex = {
  // Base layers
  base: {
    hide: -1,
    base: 0,
    above: 1,
  },

  // Component layers (10-99)
  component: {
    dropdown: 10,
    tooltip: 20,
    popover: 30,
    autocomplete: 40,
    select: 50,
    datePicker: 60,
    menu: 70,
    tabs: 80,
    accordion: 90,
  },

  // Overlay layers (100-999)
  overlay: {
    backdrop: 100,
    modal: 200,
    drawer: 300,
    toast: 400,
    notification: 500,
    tooltip: 600, // Higher than component tooltip for nested cases
  },

  // Navigation layers (1000-1999)
  navigation: {
    header: 1000,
    stickyHeader: 1100,
    sidebar: 1200,
    mobileNav: 1300,
    breadcrumb: 1400,
    pagination: 1500,
  },

  // Special layers (2000+)
  special: {
    // For elements that must always be on top
    loadingOverlay: 2000,
    tourOverlay: 2100,
    debugOverlay: 2200,
    // For editor overlays
    editorOverlay: 2300,
    editorTooltip: 2400,
    editorAutocomplete: 2500,
    // For visualization overlays
    visualizationOverlay: 2600,
    visualizationTooltip: 2700,
    // Highest - for critical alerts
    criticalAlert: 9999,
  },

  // Semantic aliases for common use cases
  semantic: {
    // Default z-index for positioned elements
    default: 1,
    // For elements that sit above content but below navigation
    contentOverlay: 100,
    // For dropdowns, selects, etc.
    dropdown: 50,
    // For modals and dialogs
    modal: 200,
    // For drawers/sidebars
    drawer: 300,
    // For toasts and notifications
    toast: 400,
    // For tooltips
    tooltip: 600,
    // For header/nav
    header: 1000,
    // For fixed footer
    footer: 100,
    // For skip links (accessibility)
    skipLink: 9999,
  },
} as const;

export type ZIndex = typeof zIndex;
export type ZIndexLayer = keyof typeof zIndex.base | keyof typeof zIndex.component | keyof typeof zIndex.overlay | keyof typeof zIndex.navigation | keyof typeof zIndex.special;
export type SemanticZIndex = keyof typeof zIndex.semantic;
