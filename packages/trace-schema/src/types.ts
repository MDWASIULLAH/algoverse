/**
 * AlgoVerse Trace Protocol v1.0 - TypeScript Definitions
 *
 * This module defines the complete type system for execution traces
 * used across all AlgoVerse components (web, mobile, backend, workers).
 *
 * Protocol Version: 1.0.0
 * Specification: docs/TRACE_PROTOCOL.md
 */

// ============================================================================
// Core Types
// ============================================================================

/** Unique identifier for a trace session */
export type TraceId = string & { readonly __brand: unique symbol };

/** Unique identifier for a single execution frame/step */
export type FrameId = number & { readonly __brand: unique symbol };

/** Unique identifier for a variable/memory location */
export type VariableId = string & { readonly __brand: unique symbol };

/** Unique identifier for a call stack frame */
export type CallFrameId = number & { readonly __brand: unique symbol };

/** Timestamp in ISO 8601 format with microsecond precision */
export type Timestamp = string & { readonly __brand: unique symbol };

/** Nanosecond-precision relative timestamp from trace start */
export type RelativeTime = number & { readonly __brand: unique symbol };

/** Memory address (hex string for display) */
export type MemoryAddress = string & { readonly __brand: unique symbol };

/** Source code location */
export interface SourceLocation {
  /** File path relative to project root */
  file: string;
  /** 1-indexed line number */
  line: number;
  /** 1-indexed column number */
  column: number;
  /** Optional function/method name */
  function?: string;
  /** Optional source code snippet */
  snippet?: string;
}

/** Supported programming languages */
export type Language =
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'cpp'
  | 'java'
  | 'dart'
  | 'go'
  | 'rust'
  | 'c'
  | 'csharp';

/** Algorithm categories for classification */
export type AlgorithmCategory =
  | 'sorting'
  | 'searching'
  | 'graph'
  | 'tree'
  | 'dynamic-programming'
  | 'string'
  | 'math'
  | 'geometry'
  | 'data-structure'
  | 'other';

/** Execution status */
export type ExecutionStatus =
  | 'pending'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'timeout'
  | 'memory-limit'
  | 'cancelled';

// ============================================================================
// Trace Metadata
// ============================================================================

/** Metadata about the trace session */
export interface TraceMetadata {
  /** Protocol version */
  version: '1.0.0';
  /** Unique trace identifier */
  traceId: TraceId;
  /** Human-readable name */
  name: string;
  /** Algorithm being traced */
  algorithm: {
    /** Algorithm name (e.g., "Quick Sort") */
    name: string;
    /** Algorithm category */
    category: AlgorithmCategory;
    /** Time complexity (e.g., "O(n log n)") */
    timeComplexity: string;
    /** Space complexity (e.g., "O(log n)") */
    spaceComplexity: string;
    /** Optional algorithm variant */
    variant?: string;
  };
  /** Programming language */
  language: Language;
  /** Language version */
  languageVersion: string;
  /** Source code that was executed */
  sourceCode: string;
  /** Input data used for execution */
  input: TraceInput;
  /** Execution configuration */
  config: TraceConfig;
  /** Environment information */
  environment: TraceEnvironment;
  /** Trace creation timestamp */
  createdAt: Timestamp;
  /** Trace completion timestamp (if completed) */
  completedAt?: Timestamp;
  /** Total execution time in nanoseconds */
  totalDurationNs?: number;
  /** Total number of frames */
  frameCount?: number;
  /** Maximum call stack depth */
  maxCallDepth?: number;
  /** Memory peak usage in bytes */
  peakMemoryBytes?: number;
  /** Custom tags for filtering */
  tags?: string[];
}

/** Input data for algorithm execution */
export interface TraceInput {
  /** Input size (e.g., array length, graph vertices) */
  size: number;
  /** Input data representation */
  data: unknown;
  /** Input description */
  description?: string;
  /** Random seed if applicable */
  seed?: number | string;
}

/** Execution configuration */
export interface TraceConfig {
  /** Maximum execution steps */
  maxSteps?: number;
  /** Maximum execution time in milliseconds */
  maxTimeMs?: number;
  /** Maximum memory in bytes */
  maxMemoryBytes?: number;
  /** Whether to capture memory snapshots */
  captureMemory?: boolean;
  /** Whether to capture variable values */
  captureVariables?: boolean;
  /** Whether to capture call stack */
  captureCallStack?: boolean;
  /** Sampling rate for high-frequency events (0-1) */
  samplingRate?: number;
  /** Custom configuration per language */
  languageConfig?: Record<string, unknown>;
}

/** Environment information */
export interface TraceEnvironment {
  /** Operating system */
  os: string;
  /** OS version */
  osVersion: string;
  /** Architecture */
  arch: string;
  /** Runtime/VM name */
  runtime: string;
  /** Runtime version */
  runtimeVersion: string;
  /** Available CPU cores */
  cpuCores: number;
  /** Total memory in bytes */
  totalMemoryBytes: number;
  /** AlgoVerse worker version */
  workerVersion: string;
  /** Custom environment variables */
  custom?: Record<string, string>;
}

// ============================================================================
// Trace Events
// ============================================================================

/** Base event interface */
export interface BaseTraceEvent {
  /** Event type discriminator */
  type: TraceEventType;
  /** Frame/step sequence number */
  frameId: FrameId;
  /** Relative timestamp from trace start (nanoseconds) */
  timestamp: RelativeTime;
  /** Wall-clock timestamp */
  wallTime: Timestamp;
}

/** All possible trace event types */
export type TraceEventType =
  // Execution flow
  | 'frame_start'
  | 'frame_end'
  | 'step'
  | 'jump'
  | 'return'
  | 'yield'
  | 'await'
  // Control flow
  | 'branch_taken'
  | 'branch_not_taken'
  | 'loop_enter'
  | 'loop_continue'
  | 'loop_exit'
  | 'function_call'
  | 'function_return'
  | 'function_throw'
  // Variable operations
  | 'variable_declare'
  | 'variable_assign'
  | 'variable_read'
  | 'variable_delete'
  | 'variable_scope_enter'
  | 'variable_scope_exit'
  // Memory operations
  | 'memory_alloc'
  | 'memory_free'
  | 'memory_read'
  | 'memory_write'
  | 'gc_start'
  | 'gc_end'
  // Data structure operations
  | 'array_access'
  | 'array_modify'
  | 'object_create'
  | 'object_property_get'
  | 'object_property_set'
  | 'map_get'
  | 'map_set'
  | 'map_delete'
  | 'set_add'
  | 'set_delete'
  | 'set_has'
  // Visualization hints
  | 'highlight_node'
  | 'highlight_edge'
  | 'highlight_variable'
  | 'highlight_line'
  | 'annotation'
  | 'milestone'
  // Comparison operations
  | 'compare'
  | 'swap'
  | 'partition'
  | 'merge'
  // I/O operations
  | 'input_read'
  | 'output_write'
  // Error/events
  | 'error'
  | 'warning'
  | 'log'
  | 'checkpoint'
  // Custom
  | 'custom';

/** Frame start event */
export interface FrameStartEvent extends BaseTraceEvent {
  type: 'frame_start';
  /** Source location where frame begins */
  location: SourceLocation;
  /** Current call depth */
  callDepth: number;
}

/** Frame end event */
export interface FrameEndEvent extends BaseTraceEvent {
  type: 'frame_end';
  /** Duration of frame in nanoseconds */
  durationNs: number;
  /** Whether frame completed normally */
  completed: boolean;
}

/** Generic step event */
export interface StepEvent extends BaseTraceEvent {
  type: 'step';
  /** Source location */
  location: SourceLocation;
  /** Operation description */
  description?: string;
}

/** Jump/branch event */
export interface JumpEvent extends BaseTraceEvent {
  type: 'jump';
  /** Target source location */
  target: SourceLocation;
  /** Condition that caused jump */
  condition?: string;
  /** Whether jump was taken */
  taken: boolean;
}

/** Function call event */
export interface FunctionCallEvent extends BaseTraceEvent {
  type: 'function_call';
  /** Function name */
  function: string;
  /** Call frame ID */
  callFrameId: CallFrameId;
  /** Arguments passed */
  args: VariableValue[];
  /** Source location of call */
  callSite: SourceLocation;
  /** Source location of function definition */
  definition?: SourceLocation;
}

/** Function return event */
export interface FunctionReturnEvent extends BaseTraceEvent {
  type: 'function_return';
  /** Call frame ID */
  callFrameId: CallFrameId;
  /** Return value */
  returnValue?: VariableValue;
  /** Return source location */
  location: SourceLocation;
}

/** Function throw event */
export interface FunctionThrowEvent extends BaseTraceEvent {
  type: 'function_throw';
  /** Call frame ID */
  callFrameId: CallFrameId;
  /** Exception value */
  exception: VariableValue;
  /** Throw source location */
  location: SourceLocation;
}

/** Variable declaration event */
export interface VariableDeclareEvent extends BaseTraceEvent {
  type: 'variable_declare';
  /** Variable ID */
  variableId: VariableId;
  /** Variable name */
  name: string;
  /** Variable type */
  type: string;
  /** Initial value */
  value?: VariableValue;
  /** Scope level */
  scopeLevel: number;
  /** Source location */
  location: SourceLocation;
  /** Whether variable is constant */
  isConst?: boolean;
}

/** Variable assignment event */
export interface VariableAssignEvent extends BaseTraceEvent {
  type: 'variable_assign';
  /** Variable ID */
  variableId: VariableId;
  /** Variable name */
  name: string;
  /** Previous value */
  previousValue?: VariableValue;
  /** New value */
  value: VariableValue;
  /** Source location */
  location: SourceLocation;
}

/** Variable read event */
export interface VariableReadEvent extends BaseTraceEvent {
  type: 'variable_read';
  /** Variable ID */
  variableId: VariableId;
  /** Variable name */
  name: string;
  /** Value read */
  value: VariableValue;
  /** Source location */
  location: SourceLocation;
}

/** Memory allocation event */
export interface MemoryAllocEvent extends BaseTraceEvent {
  type: 'memory_alloc';
  /** Memory address */
  address: MemoryAddress;
  /** Size in bytes */
  size: number;
  /** Type of allocation */
  allocType: 'stack' | 'heap' | 'global';
  /** Optional variable ID associated */
  variableId?: VariableId;
}

/** Memory free event */
export interface MemoryFreeEvent extends BaseTraceEvent {
  type: 'memory_free';
  /** Memory address */
  address: MemoryAddress;
  /** Size in bytes */
  size: number;
}

/** Array access event */
export interface ArrayAccessEvent extends BaseTraceEvent {
  type: 'array_access';
  /** Array variable ID */
  arrayId: VariableId;
  /** Index accessed */
  index: number;
  /** Value at index */
  value: VariableValue;
  /** Whether this was a read or write */
  operation: 'read' | 'write';
}

/** Array modification event */
export interface ArrayModifyEvent extends BaseTraceEvent {
  type: 'array_modify';
  /** Array variable ID */
  arrayId: VariableId;
  /** Index modified */
  index: number;
  /** Previous value */
  previousValue: VariableValue;
  /** New value */
  newValue: VariableValue;
  /** Operation type */
  operation: 'set' | 'push' | 'pop' | 'shift' | 'unshift' | 'splice' | 'sort' | 'reverse';
}

/** Highlight node event (for graph/tree visualizations) */
export interface HighlightNodeEvent extends BaseTraceEvent {
  type: 'highlight_node';
  /** Node identifier */
  nodeId: string;
  /** Highlight type */
  highlightType: 'current' | 'visited' | 'path' | 'candidate' | 'processed' | 'custom';
  /** Color override */
  color?: string;
  /** Duration in frames */
  duration?: number;
}

/** Highlight edge event */
export interface HighlightEdgeEvent extends BaseTraceEvent {
  type: 'highlight_edge';
  /** Source node ID */
  sourceId: string;
  /** Target node ID */
  targetId: string;
  /** Highlight type */
  highlightType: 'traversed' | 'relaxed' | 'path' | 'candidate' | 'custom';
  /** Color override */
  color?: string;
  /** Duration in frames */
  duration?: number;
}

/** Highlight variable event */
export interface HighlightVariableEvent extends BaseTraceEvent {
  type: 'highlight_variable';
  /** Variable ID */
  variableId: VariableId;
  /** Highlight type */
  highlightType: 'read' | 'write' | 'compare' | 'swap' | 'custom';
  /** Duration in frames */
  duration?: number;
}

/** Highlight line event */
export interface HighlightLineEvent extends BaseTraceEvent {
  type: 'highlight_line';
  /** Source location */
  location: SourceLocation;
  /** Highlight type */
  highlightType: 'current' | 'next' | 'branch' | 'loop' | 'custom';
  /** Duration in frames */
  duration?: number;
}

/** Annotation event */
export interface AnnotationEvent extends BaseTraceEvent {
  type: 'annotation';
  /** Annotation text */
  text: string;
  /** Annotation type */
  annotationType: 'info' | 'hint' | 'warning' | 'explanation' | 'complexity' | 'invariant';
  /** Associated variable IDs */
  variableIds?: VariableId[];
  /** Associated node IDs */
  nodeIds?: string[];
  /** Duration in frames */
  duration?: number;
}

/** Milestone event */
export interface MilestoneEvent extends BaseTraceEvent {
  type: 'milestone';
  /** Milestone name */
  name: string;
  /** Milestone description */
  description?: string;
  /** Progress percentage (0-100) */
  progress?: number;
  /** Associated metadata */
  metadata?: Record<string, unknown>;
}

/** Comparison event */
export interface CompareEvent extends BaseTraceEvent {
  type: 'compare';
  /** Left operand */
  left: VariableValue;
  /** Right operand */
  right: VariableValue;
  /** Comparison operator */
  operator: '<' | '<=' | '>' | '>=' | '==' | '!=' | '===' | '!==' | 'is' | 'in';
  /** Result */
  result: boolean;
  /** Source location */
  location: SourceLocation;
}

/** Swap event */
export interface SwapEvent extends BaseTraceEvent {
  type: 'swap';
  /** First variable/element */
  first: { variableId: VariableId; index?: number; value: VariableValue };
  /** Second variable/element */
  second: { variableId: VariableId; index?: number; value: VariableValue };
  /** Source location */
  location: SourceLocation;
}

/** Partition event (for quicksort-like algorithms) */
export interface PartitionEvent extends BaseTraceEvent {
  type: 'partition';
  /** Array variable ID */
  arrayId: VariableId;
  /** Pivot index */
  pivotIndex: number;
  /** Pivot value */
  pivotValue: VariableValue;
  /** Left boundary */
  left: number;
  /** Right boundary */
  right: number;
  /** Resulting partition index */
  partitionIndex: number;
  /** Source location */
  location: SourceLocation;
}

/** Merge event (for merge sort) */
export interface MergeEvent extends BaseTraceEvent {
  type: 'merge';
  /** Array variable ID */
  arrayId: VariableId;
  /** Left range */
  left: { start: number; end: number };
  /** Right range */
  right: { start: number; end: number };
  /** Merged range */
  merged: { start: number; end: number };
  /** Source location */
  location: SourceLocation;
}

/** Error event */
export interface ErrorEvent extends BaseTraceEvent {
  type: 'error';
  /** Error message */
  message: string;
  /** Error code */
  code?: string;
  /** Stack trace */
  stack?: string;
  /** Severity */
  severity: 'error' | 'fatal';
  /** Source location */
  location?: SourceLocation;
}

/** Log event */
export interface LogEvent extends BaseTraceEvent {
  type: 'log';
  /** Log level */
  level: 'debug' | 'info' | 'warn' | 'error';
  /** Log message */
  message: string;
  /** Optional structured data */
  data?: Record<string, unknown>;
}

/** Checkpoint event (for save/resume) */
export interface CheckpointEvent extends BaseTraceEvent {
  type: 'checkpoint';
  /** Checkpoint ID */
  checkpointId: string;
  /** Description */
  description?: string;
}

/** Custom event */
export interface CustomEvent extends BaseTraceEvent {
  type: 'custom';
  /** Custom event name */
  eventName: string;
  /** Custom payload */
  payload: Record<string, unknown>;
}

/** Union of all trace events */
export type TraceEvent =
  | FrameStartEvent
  | FrameEndEvent
  | StepEvent
  | JumpEvent
  | FunctionCallEvent
  | FunctionReturnEvent
  | FunctionThrowEvent
  | VariableDeclareEvent
  | VariableAssignEvent
  | VariableReadEvent
  | MemoryAllocEvent
  | MemoryFreeEvent
  | ArrayAccessEvent
  | ArrayModifyEvent
  | HighlightNodeEvent
  | HighlightEdgeEvent
  | HighlightVariableEvent
  | HighlightLineEvent
  | AnnotationEvent
  | MilestoneEvent
  | CompareEvent
  | SwapEvent
  | PartitionEvent
  | MergeEvent
  | ErrorEvent
  | LogEvent
  | CheckpointEvent
  | CustomEvent;

// ============================================================================
// Variable Values
// ============================================================================

/** Primitive value types */
export type PrimitiveValue =
  | null
  | boolean
  | number
  | string
  | bigint
  | symbol;

/** Variable value representation */
export interface VariableValue {
  /** Type identifier */
  type: VariableType;
  /** Primitive value (for primitives) */
  value?: PrimitiveValue;
  /** Object reference ID (for objects) */
  refId?: string;
  /** Array length (for arrays) */
  length?: number;
  /** Custom type name */
  typeName?: string;
  /** Display representation */
  display?: string;
  /** Memory address (if applicable) */
  address?: MemoryAddress;
  /** Size in bytes */
  size?: number;
}

/** Variable type classification */
export type VariableType =
  | 'undefined'
  | 'null'
  | 'boolean'
  | 'number'
  | 'bigint'
  | 'string'
  | 'symbol'
  | 'function'
  | 'array'
  | 'object'
  | 'map'
  | 'set'
  | 'weakmap'
  | 'weakset'
  | 'date'
  | 'regexp'
  | 'error'
  | 'promise'
  | 'generator'
  | 'iterator'
  | 'typedarray'
  | 'arraybuffer'
  | 'dataview'
  | 'class'
  | 'module'
  | 'custom';

/** Detailed object structure */
export interface ObjectStructure {
  /** Object reference ID */
  refId: string;
  /** Object type name */
  typeName: string;
  /** Properties */
  properties: PropertyDescriptor[];
  /** Prototype reference */
  prototype?: string;
  /** Whether extensible */
  extensible: boolean;
}

/** Property descriptor */
export interface PropertyDescriptor {
  /** Property key */
  key: string | number | symbol;
  /** Property value */
  value: VariableValue;
  /** Property attributes */
  writable: boolean;
  enumerable: boolean;
  configurable: boolean;
  /** Is accessor */
  isAccessor: boolean;
  /** Getter value */
  get?: VariableValue;
  /** Setter value */
  set?: VariableValue;
}

// ============================================================================
// Call Stack
// ============================================================================

/** Call stack frame */
export interface CallFrame {
  /** Unique frame ID */
  id: CallFrameId;
  /** Function name */
  function: string;
  /** Source location */
  location: SourceLocation;
  /** Local variables */
  locals: Map<VariableId, VariableValue>;
  /** Arguments */
  args: VariableValue[];
  /** This/self reference */
  thisArg?: VariableValue;
  /** Return address */
  returnAddress?: SourceLocation;
}

/** Call stack snapshot */
export interface CallStackSnapshot {
  /** Frame ID when snapshot taken */
  frameId: FrameId;
  /** Stack frames (top to bottom) */
  frames: CallFrame[];
  /** Current frame index */
  currentFrameIndex: number;
}

// ============================================================================
// Trace Frame (Aggregated View)
// ============================================================================

/** Aggregated frame for visualization */
export interface TraceFrame {
  /** Frame sequence number */
  frameId: FrameId;
  /** Wall-clock timestamp */
  timestamp: Timestamp;
  /** Relative timestamp */
  relativeTime: RelativeTime;
  /** Source location */
  location: SourceLocation;
  /** Call stack at this frame */
  callStack: CallFrame[];
  /** Variable states */
  variables: Map<VariableId, VariableValue>;
  /** Events in this frame */
  events: TraceEvent[];
  /** Visualization hints */
  highlights: VisualizationHints;
  /** Performance metrics */
  metrics: FrameMetrics;
}

/** Visualization hints for this frame */
export interface VisualizationHints {
  /** Highlighted nodes */
  nodes: NodeHighlight[];
  /** Highlighted edges */
  edges: EdgeHighlight[];
  /** Highlighted variables */
  variables: VariableHighlight[];
  /** Highlighted lines */
  lines: LineHighlight[];
  /** Annotations */
  annotations: Annotation[];
}

/** Node highlight */
export interface NodeHighlight {
  id: string;
  type: 'current' | 'visited' | 'path' | 'candidate' | 'processed' | 'custom';
  color?: string;
  label?: string;
}

/** Edge highlight */
export interface EdgeHighlight {
  source: string;
  target: string;
  type: 'traversed' | 'relaxed' | 'path' | 'candidate' | 'custom';
  color?: string;
  weight?: number;
}

/** Variable highlight */
export interface VariableHighlight {
  variableId: VariableId;
  name: string;
  type: 'read' | 'write' | 'compare' | 'swap' | 'custom';
  value: VariableValue;
}

/** Line highlight */
export interface LineHighlight {
  location: SourceLocation;
  type: 'current' | 'next' | 'branch' | 'loop' | 'custom';
}

/** Annotation */
export interface Annotation {
  id: string;
  text: string;
  type: 'info' | 'hint' | 'warning' | 'explanation' | 'complexity' | 'invariant';
  position?: { x: number; y: number };
  targetIds?: (string | VariableId)[];
}

/** Frame performance metrics */
export interface FrameMetrics {
  /** Frame duration in nanoseconds */
  durationNs: number;
  /** Memory usage in bytes */
  memoryBytes: number;
  /** CPU time in nanoseconds */
  cpuTimeNs: number;
  /** Custom metrics */
  custom?: Record<string, number>;
}

// ============================================================================
// Complete Trace
// ============================================================================

/** Complete trace document */
export interface TraceDocument {
  /** Trace metadata */
  metadata: TraceMetadata;
  /** Trace events (JSON Lines format) */
  events: TraceEvent[];
  /** Optional aggregated frames */
  frames?: TraceFrame[];
  /** Optional call stack snapshots */
  callStacks?: CallStackSnapshot[];
  /** Optional object structures */
  objects?: Map<string, ObjectStructure>;
}

/** Trace file format (for storage) */
export interface TraceFile {
  /** File format version */
  formatVersion: '1.0.0';
  /** Trace document */
  trace: TraceDocument;
  /** Optional compression info */
  compression?: 'none' | 'gzip' | 'zstd';
  /** Checksum */
  checksum?: string;
}

// ============================================================================
// Type Guards
// ============================================================================

/** Check if event is a frame event */
export function isFrameEvent(event: TraceEvent): event is FrameStartEvent | FrameEndEvent {
  return event.type === 'frame_start' || event.type === 'frame_end';
}

/** Check if event is a control flow event */
export function isControlFlowEvent(event: TraceEvent): boolean {
  return [
    'jump',
    'branch_taken',
    'branch_not_taken',
    'loop_enter',
    'loop_continue',
    'loop_exit',
    'function_call',
    'function_return',
    'function_throw',
    'return',
    'yield',
    'await',
  ].includes(event.type);
}

/** Check if event is a variable event */
export function isVariableEvent(event: TraceEvent): boolean {
  return [
    'variable_declare',
    'variable_assign',
    'variable_read',
    'variable_delete',
    'variable_scope_enter',
    'variable_scope_exit',
  ].includes(event.type);
}

/** Check if event is a memory event */
export function isMemoryEvent(event: TraceEvent): boolean {
  return [
    'memory_alloc',
    'memory_free',
    'memory_read',
    'memory_write',
    'gc_start',
    'gc_end',
  ].includes(event.type);
}

/** Check if event is a data structure event */
export function isDataStructureEvent(event: TraceEvent): boolean {
  return [
    'array_access',
    'array_modify',
    'object_create',
    'object_property_get',
    'object_property_set',
    'map_get',
    'map_set',
    'map_delete',
    'set_add',
    'set_delete',
    'set_has',
  ].includes(event.type);
}

/** Check if event is a visualization event */
export function isVisualizationEvent(event: TraceEvent): boolean {
  return [
    'highlight_node',
    'highlight_edge',
    'highlight_variable',
    'highlight_line',
    'annotation',
    'milestone',
  ].includes(event.type);
}

/** Check if event is an algorithm-specific event */
export function isAlgorithmEvent(event: TraceEvent): boolean {
  return [
    'compare',
    'swap',
    'partition',
    'merge',
  ].includes(event.type);
}

/** Get event category */
export function getEventCategory(event: TraceEvent): string {
  if (isFrameEvent(event)) return 'frame';
  if (isControlFlowEvent(event)) return 'control-flow';
  if (isVariableEvent(event)) return 'variable';
  if (isMemoryEvent(event)) return 'memory';
  if (isDataStructureEvent(event)) return 'data-structure';
  if (isVisualizationEvent(event)) return 'visualization';
  if (isAlgorithmEvent(event)) return 'algorithm';
  if (event.type === 'error' || event.type === 'warning' || event.type === 'log') return 'diagnostic';
  if (event.type === 'checkpoint') return 'checkpoint';
  if (event.type === 'custom') return 'custom';
  return 'other';
}
