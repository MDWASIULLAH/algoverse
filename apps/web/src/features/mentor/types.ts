import { SourceLocation, VariableValue, TraceEvent, Language, ExecutionStatus } from "@algoverse/trace-schema";

export type MentorMode =
  | "explain-line"
  | "explain-code"
  | "explain-3d-state"
  | "explain-error"
  | "suggest-fix"
  | "progressive-hints"
  | "complexity-analysis"
  | "alternative-approaches"
  | "counterexample"
  | "practice-questions"
  | "edge-cases"
  | "code-review"
  | "teach-concept"
  | "interview-questions"
  | "translate"
  | "compare-algorithms"
  | "revision-topics";

export type LearningLevel = "beginner" | "intermediate" | "advanced";
export type LanguageCode = "en" | "hi";

export interface MentorContext {
  sourceCode: string;
  language: Language;
  activeFrameIndex: number | null;
  frames: TraceFrame[];
  highlightedLine: number | null;
  selectedCode: string | null;
  variables: Map<string, VariableValue>;
  diagnostics: Diagnostic[];
  testResults: TestResult[];
  callStack: CallFrame[];
  executionStatus: ExecutionStatus;
  userLevel: LearningLevel;
  userLanguage: LanguageCode;
}

export interface TraceFrame {
  frameId: number;
  location: SourceLocation;
  variables: Map<string, VariableValue>;
  events: TraceEvent[];
  callStack: CallFrame[];
}

export interface CallFrame {
  id: number;
  function: string;
  location: SourceLocation;
  locals: Map<string, VariableValue>;
  args: VariableValue[];
}

export interface Diagnostic {
  file: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  severity: "error" | "warning" | "info" | "hint";
  message: string;
  code?: string;
  source: "compiler" | "runtime" | "linter";
}

export interface TestResult {
  testId: string;
  name: string;
  status: "passed" | "failed" | "error" | "timeout" | "memory-limit";
  input: unknown;
  expected: unknown;
  actual: unknown;
  durationMs: number;
  memoryBytes: number;
  errorMessage?: string;
  stackTrace?: string;
}

export interface MentorMessage {
  id: string;
  role: "user" | "assistant" | "system";
  mode: MentorMode;
  content: string;
  timestamp: Date;
  context?: Partial<MentorContext>;
  metadata?: MentorResponseMetadata;
  rating?: "helpful" | "not-helpful";
}

export interface MentorResponseMetadata {
  tokensUsed?: number;
  model?: string;
  provider?: string;
  latencyMs?: number;
  cached?: boolean;
  fallback?: boolean;
}

export interface MentorResponse {
  mode: MentorMode;
  content: string;
  codeBlocks?: CodeBlock[];
  mathExpressions?: string[];
  actions?: MentorAction[];
  followUpQuestions?: string[];
  relatedConcepts?: string[];
  confidence?: number;
}

export interface CodeBlock {
  language: string;
  code: string;
  filename?: string;
  description?: string;
}

export interface MentorAction {
  type: "apply-fix" | "copy" | "regenerate" | "rate" | "open-file" | "highlight-line" | "run-test";
  label: string;
  payload?: Record<string, unknown>;
}

export interface MentorSettings {
  provider: AIProvider;
  model: string;
  temperature: number;
  maxTokens: number;
  streamingEnabled: boolean;
  offlineMode: boolean;
  autoContext: boolean;
  showConfidence: boolean;
  learningLevel: LearningLevel;
  language: LanguageCode;
}

export type AIProvider = "openai" | "anthropic" | "ollama" | "custom" | "offline";

export interface ProviderConfig {
  name: AIProvider;
  apiKey?: string;
  baseUrl?: string;
  models: string[];
  supportsStreaming: boolean;
  supportsFunctions: boolean;
}

export interface PromptTemplate {
  mode: MentorMode;
  systemPrompt: string;
  userPromptTemplate: string;
  contextVariables: string[];
  responseSchema: ZodSchema;
}

export interface ZodSchema {
  type: "object";
  properties: Record<string, ZodProperty>;
  required: string[];
}

export interface ZodProperty {
  type: "string" | "number" | "boolean" | "array" | "object";
  description?: string;
  items?: ZodProperty;
  properties?: Record<string, ZodProperty>;
  enum?: string[];
}

export interface ConversationState {
  messages: MentorMessage[];
  currentMode: MentorMode;
  isLoading: boolean;
  error: string | null;
  context: MentorContext | null;
  settings: MentorSettings;
}

export interface MentorPanelProps {
  className?: string;
  initialMode?: MentorMode;
  onModeChange?: (mode: MentorMode) => void;
  onAction?: (action: MentorAction) => void;
}

export interface MentorChatProps {
  className?: string;
  onSendMessage?: (message: string, mode?: MentorMode) => void;
}