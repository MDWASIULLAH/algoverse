import { DataStructureType } from './visualization';

export interface RecognitionHint {
  variableName: string;
  operations: string[];
  typeAnnotations: string[];
  accessPatterns: AccessPattern[];
  mutations: MutationPattern[];
}

export interface AccessPattern {
  type: 'index' | 'push' | 'pop' | 'enqueue' | 'dequeue' | 'traverse' | 'search' | 'insert' | 'delete';
  frequency: number;
  indices?: number[];
}

export interface MutationPattern {
  type: 'assignment' | 'swap' | 'insert' | 'delete' | 'update' | 'reference';
  target: string;
  frequency: number;
}

export interface RecognitionResult {
  type: DataStructureType;
  confidence: number;
  evidence: Evidence[];
  suggestedConfig: Partial<RecognitionConfig>;
  alternatives: AlternativeRecognition[];
}

export interface Evidence {
  type: 'name' | 'operation' | 'type' | 'pattern' | 'structure';
  description: string;
  weight: number;
  matched: boolean;
}

export interface AlternativeRecognition {
  type: DataStructureType;
  confidence: number;
  reason: string;
}

export interface RecognitionConfig {
  namePatterns: Record<DataStructureType, string[]>;
  operationPatterns: Record<DataStructureType, string[]>;
  typePatterns: Record<DataStructureType, string[]>;
  minConfidence: number;
  maxAlternatives: number;
}

export interface VariableTrace {
  name: string;
  type: string;
  scope: string;
  mutations: VariableMutation[];
  accesses: VariableAccess[];
  lifetime: { start: number; end: number };
}

export interface VariableMutation {
  frame: number;
  operation: string;
  oldValue: unknown;
  newValue: unknown;
  metadata?: Record<string, unknown>;
}

export interface VariableAccess {
  frame: number;
  operation: string;
  index?: number | string;
  metadata?: Record<string, unknown>;
}

export interface StructureSignature {
  type: DataStructureType;
  requiredOperations: string[];
  optionalOperations: string[];
  forbiddenOperations: string[];
  structuralInvariants: Invariant[];
}

export interface Invariant {
  check: (state: unknown) => boolean;
  description: string;
  severity: 'error' | 'warning' | 'info';
}

