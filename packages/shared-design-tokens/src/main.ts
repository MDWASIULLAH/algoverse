/**
 * AlgoVerse Design Tokens - Main Entry Point
 * Exports all design tokens for consumption by applications
 */

export * from './colors';
export * from './typography';
export * from './spacing';
export * from './index';

// Re-export types
export type {
  Colors,
  PrimitiveColors,
  SemanticColors,
  ColorMode,
  Typography,
  FontFamily,
  FontWeight,
  FontSize,
  LineHeight,
  LetterSpacing,
  TextStyleCategory,
  Spacing,
  SpacingKey,
  SemanticSpacing,
  BorderRadius,
  BorderRadiusKey,
  SemanticBorderRadius,
  Shadows,
  ShadowKey,
  Transitions,
  TransitionDuration,
  TransitionEasing,
  TransitionPreset,
  ZIndex,
  ZIndexKey,
  Breakpoints,
  BreakpointKey,
  Container,
} from './colors';
export type { Typography } from './typography';
export type { Spacing, SpacingKey, SemanticSpacing } from './spacing';
export type {
  BorderRadius,
  BorderRadiusKey,
  SemanticBorderRadius,
  Shadows,
  ShadowKey,
  Transitions,
  TransitionDuration,
  TransitionEasing,
  TransitionPreset,
  ZIndex,
  ZIndexKey,
  Breakpoints,
  BreakpointKey,
  Container,
} from './index';

// Default theme configuration
import { colors } from './colors';
import { typography } from './typography';
import { spacing, semanticSpacing } from './spacing';
import {
  borderRadius,
  semanticBorderRadius,
  shadows,
  transitions,
  zIndex,
  breakpoints,
  container,
} from './index';

export const theme = {
  colors,
  typography,
  spacing,
  semanticSpacing,
  borderRadius,
  semanticBorderRadius,
  shadows,
  transitions,
  zIndex,
  breakpoints,
  container,
} as const;

export type Theme = typeof theme;

// Utility functions
export function getColorModeColors(mode: 'light' | 'dark') {
  return mode === 'light' ? colors.light : colors.dark;
}

export function getSpacing(value: keyof typeof spacing): string {
  return spacing[value];
}

export function getSemanticSpacing(category: keyof typeof semanticSpacing, size: string): string {
  const cat = semanticSpacing[category] as Record<string, string>;
  return cat[size] || spacing[0];
}

export function getFontSize(size: keyof typeof typography.fontSize): string {
  return typography.fontSize[size];
}

export function getShadow(level: keyof typeof shadows.elevation): string {
  return shadows.elevation[level];
}

export function getTransition(preset: keyof typeof transitions.preset): string {
  return transitions.preset[preset];
}

export function getZIndex(layer: keyof typeof zIndex): number {
  return zIndex[layer];
}

export function getBreakpoint(bp: keyof typeof breakpoints.values): number {
  return breakpoints.values[bp];
}

export function getContainerSize(size: keyof typeof container): string {
  return container[size];
}
