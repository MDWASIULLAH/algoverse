/**
 * AlgoVerse Design Tokens - Colors
 * Semantic color system supporting light and dark modes
 */

export const colors = {
  // Primitive colors (raw values)
  primitive: {
    // Brand colors
    brand: {
      50: '#eff6ff',
      100: '#dbeafe',
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a',
      950: '#172554',
    },
    // Success/Green
    success: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#22c55e',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
    },
    // Warning/Amber
    warning: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f',
    },
    // Error/Red
    error: {
      50: '#fef2f2',
      100: '#fee2e2',
      200: '#fecaca',
      300: '#fca5a5',
      400: '#f87171',
      500: '#ef4444',
      600: '#dc2626',
      700: '#b91c1c',
      800: '#991b1b',
      900: '#7f1d1d',
    },
    // Neutral/Gray
    neutral: {
      0: '#ffffff',
      50: '#fafafa',
      100: '#f5f5f5',
      200: '#e5e5e5',
      300: '#d4d4d4',
      400: '#a3a3a3',
      500: '#737373',
      600: '#525252',
      700: '#404040',
      800: '#262626',
      900: '#171717',
      950: '#0a0a0a',
      1000: '#000000',
    },
    // Code/Editor specific
    code: {
      bg: '#0d1117',
      bgSecondary: '#161b22',
      border: '#30363d',
      comment: '#8b949e',
      keyword: '#ff7b72',
      string: '#a5d6ff',
      number: '#79c0ff',
      function: '#d2a8ff',
      variable: '#ffa657',
      operator: '#ff7b72',
      punctuation: '#c9d1d9',
    },
  },

  // Semantic colors (light mode)
  light: {
    // Background
    bg: {
      primary: '#ffffff',
      secondary: '#fafafa',
      tertiary: '#f5f5f5',
      inverse: '#171717',
      code: '#0d1117',
      overlay: 'rgba(0, 0, 0, 0.5)',
      modal: 'rgba(0, 0, 0, 0.6)',
    },
    // Text
    text: {
      primary: '#171717',
      secondary: '#525252',
      tertiary: '#737373',
      inverse: '#ffffff',
      disabled: '#a3a3a3',
      link: '#2563eb',
      linkHover: '#1d4ed8',
      code: '#e6edf3',
    },
    // Border
    border: {
      primary: '#e5e5e5',
      secondary: '#d4d4d4',
      tertiary: '#a3a3a3',
      focus: '#2563eb',
      error: '#ef4444',
      success: '#22c55e',
      warning: '#f59e0b',
    },
    // Brand
    brand: {
      primary: '#2563eb',
      primaryHover: '#1d4ed8',
      primaryActive: '#1e40af',
      primaryLight: '#dbeafe',
      primaryDark: '#1e3a8a',
      onPrimary: '#ffffff',
    },
    // State
    success: {
      bg: '#f0fdf4',
      border: '#bbf7d0',
      text: '#166534',
      icon: '#22c55e',
    },
    warning: {
      bg: '#fffbeb',
      border: '#fde68a',
      text: '#92400e',
      icon: '#f59e0b',
    },
    error: {
      bg: '#fef2f2',
      border: '#fecaca',
      text: '#991b1b',
      icon: '#ef4444',
    },
    info: {
      bg: '#eff6ff',
      border: '#bfdbfe',
      text: '#1e40af',
      icon: '#3b82f6',
    },
    // Visualization specific
    visualization: {
      nodeDefault: '#60a5fa',
      nodeActive: '#f59e0b',
      nodeVisited: '#22c55e',
      nodePath: '#a855f7',
      edgeDefault: '#d4d4d4',
      edgeActive: '#f59e0b',
      edgePath: '#a855f7',
      highlight: '#fef08a',
      background: '#fafafa',
      grid: '#e5e5e5',
    },
    // Editor
    editor: {
      bg: '#0d1117',
      bgSecondary: '#161b22',
      border: '#30363d',
      lineNumber: '#484f58',
      lineNumberActive: '#c9d1d9',
      selection: 'rgba(96, 165, 250, 0.3)',
      cursor: '#60a5fa',
      bracketMatch: 'rgba(245, 158, 11, 0.5)',
      findMatch: 'rgba(245, 158, 11, 0.3)',
      findMatchHighlight: 'rgba(245, 158, 11, 0.1)',
      wordHighlight: 'rgba(96, 165, 250, 0.2)',
      wordHighlightStrong: 'rgba(96, 165, 250, 0.4)',
      indentGuide: '#30363d',
      indentGuideActive: '#484f58',
      minimapSlider: '#484f58',
      scrollbar: '#30363d',
      scrollbarHover: '#484f58',
    },
  },

  // Semantic colors (dark mode)
  dark: {
    bg: {
      primary: '#0a0a0a',
      secondary: '#171717',
      tertiary: '#262626',
      inverse: '#fafafa',
      code: '#0d1117',
      overlay: 'rgba(0, 0, 0, 0.7)',
      modal: 'rgba(0, 0, 0, 0.8)',
    },
    text: {
      primary: '#fafafa',
      secondary: '#d4d4d4',
      tertiary: '#a3a3a3',
      inverse: '#171717',
      disabled: '#737373',
      link: '#60a5fa',
      linkHover: '#93c5fd',
      code: '#e6edf3',
    },
    border: {
      primary: '#404040',
      secondary: '#525252',
      tertiary: '#737373',
      focus: '#60a5fa',
      error: '#f87171',
      success: '#4ade80',
      warning: '#fbbf24',
    },
    brand: {
      primary: '#3b82f6',
      primaryHover: '#60a5fa',
      primaryActive: '#2563eb',
      primaryLight: '#1e3a8a',
      primaryDark: '#dbeafe',
      onPrimary: '#ffffff',
    },
    success: {
      bg: '#14532d',
      border: '#166534',
      text: '#86efac',
      icon: '#4ade80',
    },
    warning: {
      bg: '#78350f',
      border: '#92400e',
      text: '#fde68a',
      icon: '#fbbf24',
    },
    error: {
      bg: '#7f1d1d',
      border: '#991b1b',
      text: '#fca5a5',
      icon: '#f87171',
    },
    info: {
      bg: '#1e3a8a',
      border: '#1e40af',
      text: '#bfdbfe',
      icon: '#60a5fa',
    },
    visualization: {
      nodeDefault: '#93c5fd',
      nodeActive: '#fbbf24',
      nodeVisited: '#4ade80',
      nodePath: '#c084fc',
      edgeDefault: '#525252',
      edgeActive: '#fbbf24',
      edgePath: '#c084fc',
      highlight: '#fef08a',
      background: '#171717',
      grid: '#404040',
    },
    editor: {
      bg: '#0d1117',
      bgSecondary: '#161b22',
      border: '#30363d',
      lineNumber: '#484f58',
      lineNumberActive: '#c9d1d9',
      selection: 'rgba(96, 165, 250, 0.3)',
      cursor: '#60a5fa',
      bracketMatch: 'rgba(245, 158, 11, 0.5)',
      findMatch: 'rgba(245, 158, 11, 0.3)',
      findMatchHighlight: 'rgba(245, 158, 11, 0.1)',
      wordHighlight: 'rgba(96, 165, 250, 0.2)',
      wordHighlightStrong: 'rgba(96, 165, 250, 0.4)',
      indentGuide: '#30363d',
      indentGuideActive: '#484f58',
      minimapSlider: '#484f58',
      scrollbar: '#30363d',
      scrollbarHover: '#484f58',
    },
  },
} as const;

export type Colors = typeof colors;
export type PrimitiveColors = typeof colors.primitive;
export type SemanticColors = typeof colors.light;
export type ColorMode = 'light' | 'dark';
