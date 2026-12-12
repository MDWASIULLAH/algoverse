import type {
  LanguageMetadata,
  LanguageCapabilityFlag,
  LanguageCapabilitySet,
} from '\''./LanguageCapabilities'\'';

export interface LanguageAdapterConfig {
  languageId: string;
  version: string;
  workingDirectory: string;
  environmentVariables?: Record<string, string>;
  resourceLimits?: ResourceLimits;
  filesystemAccess?: FilesystemAccess;
  networkPolicy?: NetworkPolicy;
  customConfig?: Record<string, unknown>;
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

export interface FilesystemAccess {
  allowedPaths: string[];
  deniedPaths: string[];
  readOnly: boolean;
  allowTemp: boolean;
}

export interface NetworkPolicy {
  allowedHosts: string[];
  deniedHosts: string[];
  allowLocalhost: boolean;
  allowPrivateNetworks: boolean;
  maxConnections?: number;
}

export interface ParseResult {
  success: boolean;
  ast?: unknown;
  errors: ParseError[];
  diagnostics: Diagnostic[];
}

export interface ParseError {
  message: string;
  location: SourceLocation;
  code?: string;
  severity: '\''error'\'' | '\''warning'\'';
}

export interface Diagnostic {
  message: string;
  location: SourceLocation;
  code?: string;
  severity: '\''error'\'' | '\''warning'\'' | '\''info'\'' | '\''hint'\'';
  source: string;
}

export interface SourceLocation {
  file: string;
  line: number;
  column: number;
  length?: number;
  function?: string;
  snippet?: string;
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

export interface CompileArtifact {
  type: '\''executable'\'' | '\''object'\'' | '\''library'\'' | '\''bytecode'\'' | '\''wasm'\'';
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
  trace?: ExecutionTrace;
  error?: ExecutionError;
}

export interface ExecutionError {
  message: string;
  type: '\''runtime'\'' | '\''timeout'\'' | '\''memory'\'' | '\''signal'\'' | '\''permission'\'';
  location?: SourceLocation;
  stackTrace?: string;
}

export interface ExecutionTrace {
  traceId: string;
  events: TraceEvent[];
  frames: TraceFrame[];
  metadata: TraceMetadata;
}

export interface TraceEvent {
  type: string;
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
  type: '\''current'\'' | '\''visited'\'' | '\''path'\'' | '\''candidate'\'' | '\''processed'\'' | '\''custom'\'';
  color?: string;
  label?: string;
}

export interface EdgeHighlight {
  source: string;
  target: string;
  type: '\''traversed'\'' | '\''relaxed'\'' | '\''path'\'' | '\''candidate'\'' | '\''custom'\'';
  color?: string;
  weight?: number;
}

export interface VariableHighlight {
  variableId: string;
  name: string;
  type: '\''read'\'' | '\''write'\'' | '\''compare'\'' | '\''swap'\'' | '\''custom'\'';
  value: VariableValue;
}

export interface LineHighlight {
  location: SourceLocation;
  type: '\''current'\'' | '\''next'\'' | '\''branch'\'' | '\''loop'\'' | '\''custom'\'';
}

export interface Annotation {
  id: string;
  text: string;
  type: '\''info'\'' | '\''hint'\'' | '\''warning'\'' | '\''explanation'\'' | '\''complexity'\'' | '\''invariant'\'';
  position?: { x: number; y: number };
  targetIds?: (string | number)[];
}

export interface FrameMetrics {
  durationNs: number;
  memoryBytes: number;
  cpuTimeNs: number;
  custom?: Record<string, number>;
}

export interface TraceMetadata {
  traceId: string;
  language: string;
  languageVersion: string;
  sourceCode: string;
  input: unknown;
  config: Record<string, unknown>;
  startedAt: string;
  completedAt?: string;
  totalDurationNs?: number;
  frameCount?: number;
  maxCallDepth?: number;
  peakMemoryBytes?: number;
}

export interface DebugSession {
  sessionId: string;
  breakpoints: Breakpoint[];
  currentFrame?: CallFrame;
  variables: Map<string, VariableValue>;
  callStack: CallFrame[];
}

export interface Breakpoint {
  id: string;
  location: SourceLocation;
  condition?: string;
  hitCount?: number;
  enabled: boolean;
  type: '\''line'\'' | '\''function'\'' | '\''exception'\'' | '\''data'\'';
}

export interface DebugStepResult {
  success: boolean;
  frame?: CallFrame;
  variables?: Map<string, VariableValue>;
  callStack?: CallFrame[];
  stopped: boolean;
  reason?: '\''breakpoint'\'' | '\''step'\'' | '\''exception'\'' | '\''entry'\'' | '\''exit'\'';
  error?: string;
}

export interface LanguageAdapter {
  readonly languageId: string;
  readonly supportedVersions: readonly string[];
  readonly capabilities: LanguageCapabilitySet;

  initialize(config: LanguageAdapterConfig): Promise<void>;
  parse(source: string, filePath?: string): Promise<ParseResult>;
  analyze(source: string, filePath?: string): Promise<Diagnostic[]>;
  compile(source: string, options?: CompileOptions): Promise<CompileResult>;
  execute(compiled: CompileResult, input?: unknown): Promise<ExecutionResult>;
  trace(source: string, input?: unknown, config?: TraceConfig): Promise<ExecutionTrace>;
  debug(source: string, breakpoints: Breakpoint[]): Promise<DebugSession>;
  stepDebug(sessionId: string, action: '\''continue'\'' | '\''stepOver'\'' | '\''stepInto'\'' | '\''stepOut'\''): Promise<DebugStepResult>;
  setBreakpoint(sessionId: string, breakpoint: Breakpoint): Promise<void>;
  removeBreakpoint(sessionId: string, breakpointId: string): Promise<void>;
  getCapabilities(): LanguageCapabilitySet;
  shutdown(): Promise<void>;
}

export interface CompileOptions {
  optimizationLevel?: '\''none'\'' | '\''speed'\'' | '\''size'\'';
  targetArch?: string;
  debugInfo?: boolean;
  outputPath?: string;
  defines?: Record<string, string>;
  includePaths?: string[];
  languageStandard?: string;
  customFlags?: string[];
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

export abstract class BaseLanguageAdapter implements LanguageAdapter {
  public abstract readonly languageId: string;
  public abstract readonly supportedVersions: readonly string[];
  public abstract readonly capabilities: LanguageCapabilitySet;

  protected config?: LanguageAdapterConfig;
  protected initialized = false;

  async initialize(config: LanguageAdapterConfig): Promise<void> {
    this.config = config;
    this.initialized = true;
    await this.doInitialize(config);
  }

  protected abstract doInitialize(config: LanguageAdapterConfig): Promise<void>;

  abstract parse(source: string, filePath?: string): Promise<ParseResult>;
  abstract analyze(source: string, filePath?: string): Promise<Diagnostic[]>;
  abstract compile(source: string, options?: CompileOptions): Promise<CompileResult>;
  abstract execute(compiled: CompileResult, input?: unknown): Promise<ExecutionResult>;
  abstract trace(source: string, input?: unknown, config?: TraceConfig): Promise<ExecutionTrace>;
  abstract debug(source: string, breakpoints: Breakpoint[]): Promise<DebugSession>;
  abstract stepDebug(sessionId: string, action: '\''continue'\'' | '\''stepOver'\'' | '\''stepInto'\'' | '\''stepOut'\''): Promise<DebugStepResult>;
  abstract setBreakpoint(sessionId: string, breakpoint: Breakpoint): Promise<void>;
  abstract removeBreakpoint(sessionId: string, breakpointId: string): Promise<void>;

  getCapabilities(): LanguageCapabilitySet {
    return this.capabilities;
  }

  async shutdown(): Promise<void> {
    this.initialized = false;
    await this.doShutdown();
  }

  protected abstract doShutdown(): Promise<void>;

  protected checkInitialized(): void {
    if (!this.initialized) {
      throw new Error(`Adapter ${this.languageId} not initialized`);
    }
  }

  protected createParseError(message: string, location: SourceLocation, code?: string): ParseError {
    return { message, location, code, severity: '\''error'\'' };
  }

  protected createDiagnostic(
    message: string,
    location: SourceLocation,
    severity: '\''error'\'' | '\''warning'\'' | '\''info'\'' | '\''hint'\'' = '\''error'\'',
    code?: string
  ): Diagnostic {
    return { message, location, code, severity, source: this.languageId };
  }

  protected createSourceLocation(
    file: string,
    line: number,
    column: number,
    functionName?: string,
    snippet?: string
  ): SourceLocation {
    return { file, line, column, function: functionName, snippet };
  }
}
