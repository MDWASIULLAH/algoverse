import type { LanguageMetadata, LanguageCapabilityFlag } from '@algoverse/simulation-engine';

export interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (languageId: string) => void;
  showCapabilities?: boolean;
  filterCapabilities?: LanguageCapabilityFlag[];
  disabledLanguages?: string[];
  className?: string;
}

export interface CapabilityBadgeProps {
  capability: LanguageCapabilityFlag;
  enabled: boolean;
  compact?: boolean;
  tooltip?: boolean;
}

export const CAPABILITY_LABELS: Record<LanguageCapabilityFlag, string> = {
  canEdit: 'Edit',
  canHighlight: 'Highlight',
  canParse: 'Parse',
  canStaticAnalysis: 'Static Analysis',
  canCompile: 'Compile',
  canExecute: 'Execute',
  canTrace: 'Trace',
  canInspectVariables: 'Inspect Vars',
  canInspectObjects: 'Inspect Objects',
  canVisualizeStructures: 'Visualize',
  canAIExplain: 'AI Explain',
};

export const CAPABILITY_DESCRIPTIONS: Record<LanguageCapabilityFlag, string> = {
  canEdit: 'Basic syntax highlighting and editing support',
  canHighlight: 'Advanced syntax highlighting with semantic tokens',
  canParse: 'Parse source code into AST',
  canStaticAnalysis: 'Linting, type checking, and diagnostics',
  canCompile: 'Compile source to executable bytecode or binary',
  canExecute: 'Run code and capture output',
  canTrace: 'Generate detailed execution traces with step-by-step events',
  canInspectVariables: 'Inspect variable values at runtime',
  canInspectObjects: 'Inspect complex objects, heap structures, and references',
  canVisualizeStructures: 'Recognize and visualize common data structures',
  canAIExplain: 'Generate AI-powered explanations of code behavior',
};

export const CAPABILITY_ICONS: Record<LanguageCapabilityFlag, string> = {
  canEdit: '✏️',
  canHighlight: '🎨',
  canParse: '🌳',
  canStaticAnalysis: '🔍',
  canCompile: '⚙️',
  canExecute: '▶️',
  canTrace: '📊',
  canInspectVariables: '🔬',
  canInspectObjects: '🧱',
  canVisualizeStructures: '📈',
  canAIExplain: '🤖',
};

export function getLanguageDisplayName(language: LanguageMetadata): string {
  return language.displayName;
}

export function getLanguageExtensions(language: LanguageMetadata): string {
  return language.extensions.join(', ');
}

export function getLanguageCapabilities(language: LanguageMetadata): LanguageCapabilityFlag[] {
  return Array.from(language.capabilities);
}

export function isCapabilityEnabled(language: LanguageMetadata, capability: LanguageCapabilityFlag): boolean {
  return language.capabilities.has(capability);
}

export function getEnabledCapabilities(language: LanguageMetadata): LanguageCapabilityFlag[] {
  return Array.from(language.capabilities);
}

export function getDisabledCapabilities(language: LanguageMetadata, allCapabilities: LanguageCapabilityFlag[]): LanguageCapabilityFlag[] {
  return allCapabilities.filter((cap) => !language.capabilities.has(cap));
}

