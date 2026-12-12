/**
 * AlgoVerse Trace Protocol v1.0 - Main Entry Point
 * Exports all types, schemas, and utilities
 */

export * from './types';
export * from './schemas';

// Re-export commonly used types
export type {
  TraceId,
  FrameId,
  VariableId,
  CallFrameId,
  Timestamp,
  RelativeTime,
  MemoryAddress,
  SourceLocation,
  Language,
  AlgorithmCategory,
  ExecutionStatus,
  TraceMetadata,
  TraceInput,
  TraceConfig,
  TraceEnvironment,
  TraceEventType,
  BaseTraceEvent,
  FrameStartEvent,
  FrameEndEvent,
  StepEvent,
  JumpEvent,
  FunctionCallEvent,
  FunctionReturnEvent,
  FunctionThrowEvent,
  VariableDeclareEvent,
  VariableAssignEvent,
  VariableReadEvent,
  MemoryAllocEvent,
  MemoryFreeEvent,
  ArrayAccessEvent,
  ArrayModifyEvent,
  HighlightNodeEvent,
  HighlightEdgeEvent,
  HighlightVariableEvent,
  HighlightLineEvent,
  AnnotationEvent,
  MilestoneEvent,
  CompareEvent,
  SwapEvent,
  PartitionEvent,
  MergeEvent,
  ErrorEvent,
  LogEvent,
  CheckpointEvent,
  CustomEvent,
  TraceEvent,
  PrimitiveValue,
  VariableValue,
  VariableType,
  ObjectStructure,
  PropertyDescriptor,
  CallFrame,
  CallStackSnapshot,
  TraceFrame,
  VisualizationHints,
  FrameMetrics,
  TraceDocument,
  TraceFile,
} from './types';

export {
  isFrameEvent,
  isControlFlowEvent,
  isVariableEvent,
  isMemoryEvent,
  isDataStructureEvent,
  isVisualizationEvent,
  isAlgorithmEvent,
  getEventCategory,
} from './types';

export { schemas, eventSchemaMap, type SchemaName } from './schemas';

// Protocol version
export const PROTOCOL_VERSION = '1.0.0' as const;

// MIME type for trace files
export const TRACE_MIME_TYPE = 'application/vnd.algoverse.trace+json' as const;

// File extension
export const TRACE_FILE_EXTENSION = '.avtrace' as const;

// Magic bytes for trace file identification
export const TRACE_MAGIC_BYTES = new Uint8Array([0x41, 0x56, 0x54, 0x52]) as const; // "AVTR"

// Default configuration
export const DEFAULT_TRACE_CONFIG = {
  maxSteps: 100000,
  maxTimeMs: 30000,
  maxMemoryBytes: 512 * 1024 * 1024, // 512 MB
  captureMemory: true,
  captureVariables: true,
  captureCallStack: true,
  samplingRate: 1.0,
} as const;

// Supported languages with file extensions
export const LANGUAGE_EXTENSIONS: Record<string, string[]> = {
  python: ['.py'],
  javascript: ['.js', '.jsx', '.mjs'],
  typescript: ['.ts', '.tsx'],
  cpp: ['.cpp', '.cc', '.cxx', '.hpp', '.h'],
  java: ['.java'],
  dart: ['.dart'],
  go: ['.go'],
  rust: ['.rs'],
  c: ['.c', '.h'],
  csharp: ['.cs'],
} as const;

// Language display names
export const LANGUAGE_DISPLAY_NAMES: Record<string, string> = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  cpp: 'C++',
  java: 'Java',
  dart: 'Dart',
  go: 'Go',
  rust: 'Rust',
  c: 'C',
  csharp: 'C#',
} as const;

// Algorithm categories with display names
export const ALGORITHM_CATEGORIES: Record<string, string> = {
  sorting: 'Sorting',
  searching: 'Searching',
  graph: 'Graph Algorithms',
  tree: 'Tree Algorithms',
  'dynamic-programming': 'Dynamic Programming',
  string: 'String Algorithms',
  math: 'Mathematical Algorithms',
  geometry: 'Computational Geometry',
  'data-structure': 'Data Structures',
  other: 'Other',
} as const;

// Event type display names
export const EVENT_TYPE_DISPLAY_NAMES: Record<string, string> = {
  frame_start: 'Frame Start',
  frame_end: 'Frame End',
  step: 'Step',
  jump: 'Jump',
  branch_taken: 'Branch Taken',
  branch_not_taken: 'Branch Not Taken',
  loop_enter: 'Loop Enter',
  loop_continue: 'Loop Continue',
  loop_exit: 'Loop Exit',
  function_call: 'Function Call',
  function_return: 'Function Return',
  function_throw: 'Function Throw',
  return: 'Return',
  yield: 'Yield',
  await: 'Await',
  variable_declare: 'Variable Declare',
  variable_assign: 'Variable Assign',
  variable_read: 'Variable Read',
  variable_delete: 'Variable Delete',
  variable_scope_enter: 'Scope Enter',
  variable_scope_exit: 'Scope Exit',
  memory_alloc: 'Memory Alloc',
  memory_free: 'Memory Free',
  memory_read: 'Memory Read',
  memory_write: 'Memory Write',
  gc_start: 'GC Start',
  gc_end: 'GC End',
  array_access: 'Array Access',
  array_modify: 'Array Modify',
  object_create: 'Object Create',
  object_property_get: 'Property Get',
  object_property_set: 'Property Set',
  map_get: 'Map Get',
  map_set: 'Map Set',
  map_delete: 'Map Delete',
  set_add: 'Set Add',
  set_delete: 'Set Delete',
  set_has: 'Set Has',
  highlight_node: 'Highlight Node',
  highlight_edge: 'Highlight Edge',
  highlight_variable: 'Highlight Variable',
  highlight_line: 'Highlight Line',
  annotation: 'Annotation',
  milestone: 'Milestone',
  compare: 'Compare',
  swap: 'Swap',
  partition: 'Partition',
  merge: 'Merge',
  input_read: 'Input Read',
  output_write: 'Output Write',
  error: 'Error',
  warning: 'Warning',
  log: 'Log',
  checkpoint: 'Checkpoint',
  custom: 'Custom',
} as const;
