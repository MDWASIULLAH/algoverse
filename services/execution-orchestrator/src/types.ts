/**
 * Execution Orchestrator - Type Definitions
 * Core types for job queue, worker management, and trace streaming
 */

export interface Job {
  id: string;
  traceId: string;
  type: JobType;
  priority: JobPriority;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  payload: JobPayload;
  result?: JobResult;
  error?: JobError;
  retries: number;
  maxRetries: number;
  assignedWorkerId?: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export type JobType = 'execute' | 'trace' | 'compile' | 'analyze' | 'debug';
export type JobPriority = 'low' | 'normal' | 'high' | 'critical';
export type JobStatus = 'pending' | 'queued' | 'assigned' | 'running' | 'completed' | 'failed' | 'cancelled' | 'timeout';

export interface JobPayload {
  code: string;
  language: string;
  languageVersion?: string;
  input?: unknown;
  algorithmName?: string;
  algorithmCategory?: string;
  trace?: boolean;
  traceConfig?: TraceConfig;
  compileOptions?: CompileOptions;
  debugConfig?: DebugConfig;
  resourceLimits?: ResourceLimits;
  environmentVariables?: Record<string, string>;
}

export interface TraceConfig {
  maxSteps?: number;
  maxTimeMs?: number;
  maxMemoryBytes?: number;
  captureMemory?: boolean;
  captureVariables?: boolean;
  captureCallStack?: boolean;
  samplingRate?: number;
  visualizeStructures?: boolean;
  languageConfig?: Record<string, unknown>;
}

export interface CompileOptions {
  optimizationLevel?: 'none' | 'speed' | 'size';
  targetArch?: string;
  debugInfo?: boolean;
  outputPath?: string;
  defines?: Record<string, string>;
  includePaths?: string[];
  languageStandard?: string;
  customFlags?: string[];
}

export interface DebugConfig {
  breakpoints: Breakpoint[];
  stopOnEntry?: boolean;
  stopOnException?: boolean;
}

export interface Breakpoint {
  id: string;
  location: SourceLocation;
  condition?: string;
  hitCount?: number;
  enabled: boolean;
  type: 'line' | 'function' | 'exception' | 'data';
}

export interface SourceLocation {
  file: string;
  line: number;
  column: number;
  function?: string;
  snippet?: string;
}

export interface ResourceLimits {
  maxCpuTimeMs?: number;
  maxMemoryBytes?: number;
  maxWallTimeMs?: number;
  maxOutputBytes?: number;
  maxFileSizeBytes?: number;
  maxOpenFiles?: number;
  maxProcesses?: number;
}

export interface JobResult {
  traceId: string;
  status: 'completed' | 'failed' | 'timeout' | 'cancelled';
  output?: unknown;
  trace?: TraceDocument;
  compileResult?: CompileResult;
  executionResult?: ExecutionResult;
  debugSession?: DebugSession;
  durationMs: number;
  memoryPeakBytes?: number;
  cpuTimeMs?: number;
  metadata?: Record<string, unknown>;
}

export interface JobError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  retryable: boolean;
}

export interface TraceDocument {
  metadata: TraceMetadata;
  events: TraceEvent[];
  frames?: TraceFrame[];
  callStacks?: CallStackSnapshot[];
  objects?: Map<string, ObjectStructure>;
}

export interface TraceMetadata {
  traceId: string;
  algorithmName: string;
  algorithmCategory: string;
  language: string;
  languageVersion: string;
  sourceCode: string;
  inputData: unknown;
  config: Record<string, unknown>;
  startedAt: string;
  completedAt?: string;
  totalDurationNs?: number;
  frameCount?: number;
  maxCallDepth?: number;
  peakMemoryBytes?: number;
}

export type TraceEventType =
  | 'frame_start' | 'frame_end' | 'step' | 'jump' | 'return' | 'yield' | 'await'
  | 'branch_taken' | 'branch_not_taken' | 'loop_enter' | 'loop_continue' | 'loop_exit'
  | 'function_call' | 'function_return' | 'function_throw'
  | 'variable_declare' | 'variable_assign' | 'variable_read' | 'variable_delete'
  | 'variable_scope_enter' | 'variable_scope_exit'
  | 'memory_alloc' | 'memory_free' | 'memory_read' | 'memory_write' | 'gc_start' | 'gc_end'
  | 'array_access' | 'array_modify' | 'object_create' | 'object_property_get' | 'object_property_set'
  | 'map_get' | 'map_set' | 'map_delete' | 'set_add' | 'set_delete' | 'set_has'
  | 'highlight_node' | 'highlight_edge' | 'highlight_variable' | 'highlight_line'
  | 'annotation' | 'milestone' | 'compare' | 'swap' | 'partition' | 'merge'
  | 'input_read' | 'output_write' | 'error' | 'warning' | 'log' | 'checkpoint' | 'custom';

export interface TraceEvent {
  type: TraceEventType;
  frameId: number;
  timestamp: number;
  wallTime: string;
  location?: SourceLocation;
  data?: Record<string, unknown>;
}

export interface TraceFrame {
  frameId: number;
  timestamp: string;
  relativeTime: number;
  location: SourceLocation;
  callStack: CallFrame[];
  variables: Map<string, VariableValue>;
  events: TraceEvent[];
  highlights: VisualizationHints;
  metrics: FrameMetrics;
}

export interface CallFrame {
  id: number;
  function: string;
  location: SourceLocation;
  locals: Map<string, VariableValue>;
  args: VariableValue[];
  thisArg?: VariableValue;
  returnAddress?: SourceLocation;
}

export interface VariableValue {
  type: string;
  value?: unknown;
  refId?: string;
  length?: number;
  typeName?: string;
  display?: string;
  address?: string;
  size?: number;
}

export interface VisualizationHints {
  nodes: NodeHighlight[];
  edges: EdgeHighlight[];
  variables: VariableHighlight[];
  lines: LineHighlight[];
  annotations: Annotation[];
}

export interface NodeHighlight {
  id: string;
  type: 'current' | 'visited' | 'path' | 'candidate' | 'processed' | 'custom';
  color?: string;
  label?: string;
}

export interface EdgeHighlight {
  source: string;
  target: string;
  type: 'traversed' | 'relaxed' | 'path' | 'candidate' | 'custom';
  color?: string;
  weight?: number;
}

export interface VariableHighlight {
  variableId: string;
  name: string;
  type: 'read' | 'write' | 'compare' | 'swap' | 'custom';
  value: VariableValue;
}

export interface LineHighlight {
  location: SourceLocation;
  type: 'current' | 'next' | 'branch' | 'loop' | 'custom';
}

export interface Annotation {
  id: string;
  text: string;
  type: 'info' | 'hint' | 'warning' | 'explanation' | 'complexity' | 'invariant';
  position?: { x: number; y: number };
  targetIds?: (string | number)[];
}

export interface FrameMetrics {
  durationNs: number;
  memoryBytes: number;
  cpuTimeNs: number;
  custom?: Record<string, number>;
}

export interface CallStackSnapshot {
  frameId: number;
  frames: CallFrame[];
  currentFrameIndex: number;
}

export interface ObjectStructure {
  refId: string;
  typeName: string;
  properties: PropertyDescriptor[];
  prototype?: string;
  extensible: boolean;
}

export interface PropertyDescriptor {
  key: string | number;
  value: VariableValue;
  writable: boolean;
  enumerable: boolean;
  configurable: boolean;
  isAccessor: boolean;
  get?: VariableValue;
  set?: VariableValue;
}

export interface CompileResult {
  success: boolean;
  outputPath?: string;
  executablePath?: string;
  errors: CompileError[];
  diagnostics: Diagnostic[];
  artifacts: CompileArtifact[];
  metadata?: Record<string, unknown>;
}

export interface CompileError {
  message: string;
  location?: SourceLocation;
  code?: string;
}

export interface Diagnostic {
  message: string;
  location: SourceLocation;
  code?: string;
  severity: 'error' | 'warning' | 'info' | 'hint';
  source: string;
}

export interface CompileArtifact {
  type: 'executable' | 'object' | 'library' | 'bytecode' | 'wasm';
  path: string;
  size: number;
}

export interface ExecutionResult {
  success: boolean;
  exitCode?: number;
  stdout: string;
  stderr: string;
  durationMs: number;
  memoryPeakBytes?: number;
  cpuTimeMs?: number;
  trace?: TraceDocument;
  error?: ExecutionError;
}

export interface ExecutionError {
  message: string;
  type: 'runtime' | 'timeout' | 'memory' | 'signal' | 'permission';
  location?: SourceLocation;
  stackTrace?: string;
}

export interface DebugSession {
  sessionId: string;
  breakpoints: Breakpoint[];
  currentFrame?: CallFrame;
  variables: Map<string, VariableValue>;
  callStack: CallFrame[];
  status: 'active' | 'paused' | 'terminated';
}

export interface Worker {
  id: string;
  name: string;
  status: WorkerStatus;
  capabilities: WorkerCapabilities;
  currentJobId?: string;
  startedAt: string;
  lastHeartbeat: string;
  jobsCompleted: number;
  jobsFailed: number;
  averageJobDurationMs: number;
  metadata?: Record<string, unknown>;
}

export type WorkerStatus = 'starting' | 'idle' | 'busy' | 'unhealthy' | 'shutting_down' | 'offline';

export interface WorkerCapabilities {
  languages: string[];
  maxConcurrentJobs: number;
  supportedJobTypes: JobType[];
  resourceLimits: ResourceLimits;
  features: WorkerFeature[];
}

export type WorkerFeature = 'tracing' | 'debugging' | 'profiling' | 'visualization' | 'ai_explanation';

export interface WorkerRegistration {
  name: string;
  capabilities: WorkerCapabilities;
  metadata?: Record<string, unknown>;
}

export interface QueueStats {
  pending: number;
  queued: number;
  running: number;
  completed: number;
  failed: number;
  cancelled: number;
  averageWaitTimeMs: number;
  averageExecutionTimeMs: number;
  throughputPerMinute: number;
}

export interface OrchestratorConfig {
  redis: RedisConfig;
  jobQueue: JobQueueConfig;
  workerPool: WorkerPoolConfig;
  traceStreaming: TraceStreamingConfig;
  defaults: DefaultConfig;
}

export interface RedisConfig {
  url: string;
  maxRetries: number;
  retryDelayMs: number;
  connectionTimeoutMs: number;
  commandTimeoutMs: number;
  poolSize: number;
}

export interface JobQueueConfig {
  maxConcurrentJobs: number;
  defaultJobTimeoutMs: number;
  maxRetries: number;
  retryDelayMs: number;
  priorityLevels: number;
  deadLetterQueueEnabled: boolean;
  deadLetterMaxSize: number;
}

export interface WorkerPoolConfig {
  minWorkers: number;
  maxWorkers: number;
  scaleUpThreshold: number;
  scaleDownThreshold: number;
  scaleUpCooldownMs: number;
  scaleDownCooldownMs: number;
  healthCheckIntervalMs: number;
  workerTimeoutMs: number;
  gracefulShutdownTimeoutMs: number;
}

export interface TraceStreamingConfig {
  enabled: boolean;
  websocketPort: number;
  maxConnections: number;
  bufferSize: number;
  flushIntervalMs: number;
  compressionEnabled: boolean;
}

export interface DefaultConfig {
  traceConfig: TraceConfig;
  resourceLimits: ResourceLimits;
  languageVersion: Record<string, string>;
}
