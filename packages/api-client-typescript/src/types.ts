/**
 * AlgoVerse API Client - Core Types
 * Generated from OpenAPI specification
 */

// ============================================================================
// Base Types
// ============================================================================

export interface ApiResponse<T> {
  data: T;
  meta?: ResponseMeta;
}

export interface ResponseMeta {
  timestamp: string;
  requestId: string;
  version: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  statusCode: number;
  timestamp: string;
  path: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// ============================================================================
// Authentication
// ============================================================================

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
  fullName?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface User {
  id: string;
  email: string;
  username: string;
  fullName?: string;
  avatarUrl?: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  preferences: UserPreferences;
}

export type UserRole = 'user' | 'premium' | 'admin' | 'instructor';

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  editorTheme: string;
  fontSize: number;
  animationsEnabled: boolean;
  soundEnabled: boolean;
  notifications: NotificationPreferences;
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  inApp: boolean;
  marketing: boolean;
  security: boolean;
  updates: boolean;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface ResendVerificationRequest {
  email: string;
}

// ============================================================================
// Projects
// ============================================================================

export interface Project {
  id: string;
  name: string;
  description?: string;
  algorithmId?: string;
  algorithmName?: string;
  language: Language;
  sourceCode: string;
  inputData?: unknown;
  isPublic: boolean;
  isTemplate: boolean;
  tags: string[];
  ownerId: string;
  owner?: User;
  collaborators: ProjectCollaborator[];
  runs: ProjectRunSummary[];
  createdAt: string;
  updatedAt: string;
  lastRunAt?: string;
}

export interface ProjectCollaborator {
  userId: string;
  user: User;
  role: CollaboratorRole;
  addedAt: string;
}

export type CollaboratorRole = 'viewer' | 'editor' | 'owner';

export interface ProjectRunSummary {
  id: string;
  status: ExecutionStatus;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  frameCount?: number;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  algorithmId?: string;
  language: Language;
  sourceCode?: string;
  inputData?: unknown;
  isPublic?: boolean;
  isTemplate?: boolean;
  tags?: string[];
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  sourceCode?: string;
  inputData?: unknown;
  isPublic?: boolean;
  isTemplate?: boolean;
  tags?: string[];
}

export interface ProjectListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  language?: Language;
  algorithmId?: string;
  tag?: string;
  isPublic?: boolean;
  sortBy?: ProjectSortField;
  sortOrder?: SortOrder;
}

export type ProjectSortField = 'createdAt' | 'updatedAt' | 'name' | 'lastRunAt' | 'runCount';
export type SortOrder = 'asc' | 'desc';

// ============================================================================
// Executions/Runs
// ============================================================================

export interface ExecutionRun {
  id: string;
  projectId: string;
  project?: Project;
  status: ExecutionStatus;
  language: Language;
  sourceCode: string;
  inputData?: unknown;
  outputData?: unknown;
  error?: ExecutionError;
  traceId?: string;
  metrics: ExecutionMetrics;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  triggeredBy: TriggerType;
  triggeredByUserId?: string;
}

export type ExecutionStatus =
  | 'pending'
  | 'queued'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'timeout'
  | 'memory_limit'
  | 'cancelled'
  | 'error';

export type TriggerType = 'manual' | 'scheduled' | 'api' | 'webhook' | 'test';

export interface ExecutionError {
  type: string;
  message: string;
  stack?: string;
  frameId?: number;
  location?: SourceLocation;
}

export interface ExecutionMetrics {
  frameCount: number;
  maxCallDepth: number;
  peakMemoryBytes: number;
  cpuTimeMs: number;
  wallTimeMs: number;
  variableCount: number;
  eventCount: number;
}

export interface SourceLocation {
  file: string;
  line: number;
  column: number;
  function?: string;
}

export interface CreateRunRequest {
  projectId: string;
  sourceCode?: string;
  inputData?: unknown;
  config?: ExecutionConfig;
}

export interface ExecutionConfig {
  maxSteps?: number;
  maxTimeMs?: number;
  maxMemoryBytes?: number;
  captureMemory?: boolean;
  captureVariables?: boolean;
  captureCallStack?: boolean;
  samplingRate?: number;
}

export interface RunListParams {
  page?: number;
  pageSize?: number;
  projectId?: string;
  status?: ExecutionStatus;
  language?: Language;
  triggeredBy?: TriggerType;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: RunSortField;
  sortOrder?: SortOrder;
}

export type RunSortField = 'startedAt' | 'completedAt' | 'durationMs' | 'frameCount';

// ============================================================================
// Traces
// ============================================================================

export interface Trace {
  id: string;
  runId: string;
  run?: ExecutionRun;
  metadata: TraceMetadata;
  frameCount: number;
  totalDurationNs: number;
  peakMemoryBytes: number;
  maxCallDepth: number;
  createdAt: string;
  downloadUrl?: string;
}

export interface TraceMetadata {
  version: string;
  traceId: string;
  name: string;
  algorithm: {
    name: string;
    category: string;
    timeComplexity: string;
    spaceComplexity: string;
    variant?: string;
  };
  language: Language;
  languageVersion: string;
  sourceCode: string;
  input: {
    size: number;
    data: unknown;
    description?: string;
    seed?: number | string;
  };
  config: ExecutionConfig;
  environment: {
    os: string;
    osVersion: string;
    arch: string;
    runtime: string;
    runtimeVersion: string;
    cpuCores: number;
    totalMemoryBytes: number;
    workerVersion: string;
  };
  createdAt: string;
  completedAt?: string;
  tags?: string[];
}

export interface TraceListParams {
  page?: number;
  pageSize?: number;
  runId?: string;
  algorithmCategory?: string;
  language?: Language;
  dateFrom?: string;
  dateTo?: string;
}

export interface TraceFrame {
  frameId: number;
  timestamp: string;
  relativeTime: number;
  location: SourceLocation;
  callStack: CallFrame[];
  variables: Record<string, VariableValue>;
  events: TraceEvent[];
  highlights: VisualizationHints;
  metrics: FrameMetrics;
}

export interface TraceEvent {
  type: string;
  frameId: number;
  timestamp: number;
  wallTime: string;
  [key: string]: unknown;
}

export interface CallFrame {
  id: number;
  function: string;
  location: SourceLocation;
  locals: Record<string, VariableValue>;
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
  type: string;
  color?: string;
  label?: string;
}

export interface EdgeHighlight {
  source: string;
  target: string;
  type: string;
  color?: string;
  weight?: number;
}

export interface VariableHighlight {
  variableId: string;
  name: string;
  type: string;
  value: VariableValue;
}

export interface LineHighlight {
  location: SourceLocation;
  type: string;
}

export interface Annotation {
  id: string;
  text: string;
  type: string;
  position?: { x: number; y: number };
  targetIds?: (string | number)[];
}

export interface FrameMetrics {
  durationNs: number;
  memoryBytes: number;
  cpuTimeNs: number;
  custom?: Record<string, number>;
}

// ============================================================================
// Algorithms
// ============================================================================

export interface Algorithm {
  id: string;
  name: string;
  description: string;
  category: AlgorithmCategory;
  timeComplexity: string;
  spaceComplexity: string;
  difficulty: DifficultyLevel;
  tags: string[];
  languages: Language[];
  pseudocode?: string;
  explanation?: string;
  references?: AlgorithmReference[];
  createdAt: string;
  updatedAt: string;
}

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

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface AlgorithmReference {
  title: string;
  url: string;
  type: 'paper' | 'book' | 'article' | 'video' | 'implementation';
}

export interface AlgorithmListParams {
  category?: AlgorithmCategory;
  difficulty?: DifficultyLevel;
  language?: Language;
  tag?: string;
  search?: string;
  sortBy?: AlgorithmSortField;
  sortOrder?: SortOrder;
}

export type AlgorithmSortField = 'name' | 'category' | 'difficulty' | 'createdAt';

// ============================================================================
// Challenges
// ============================================================================

export interface Challenge {
  id: string;
  title: string;
  description: string;
  algorithmId?: string;
  algorithm?: Algorithm;
  difficulty: DifficultyLevel;
  category: AlgorithmCategory;
  timeLimitMs: number;
  memoryLimitBytes: number;
  testCases: ChallengeTestCase[];
  starterCode: Record<Language, string>;
  solutionCode?: Record<Language, string>;
  hints: ChallengeHint[];
  tags: string[];
  points: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ChallengeTestCase {
  id: string;
  input: unknown;
  expectedOutput: unknown;
  isHidden: boolean;
  description?: string;
}

export interface ChallengeHint {
  id: string;
  level: number;
  title: string;
  content: string;
  unlockCondition?: string;
}

export interface ChallengeAttempt {
  id: string;
  challengeId: string;
  userId: string;
  language: Language;
  sourceCode: string;
  status: ExecutionStatus;
  score: number;
  passedTests: number;
  totalTests: number;
  executionTimeMs?: number;
  memoryUsedBytes?: number;
  submittedAt: string;
}

export interface SubmitChallengeRequest {
  challengeId: string;
  language: Language;
  sourceCode: string;
}

// ============================================================================
// Learning/Progress
// ============================================================================

export interface LearningPath {
  id: string;
  name: string;
  description: string;
  category: AlgorithmCategory;
  difficulty: DifficultyLevel;
  estimatedHours: number;
  modules: LearningModule[];
  prerequisites: string[];
  tags: string[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningModule {
  id: string;
  learningPathId: string;
  name: string;
  description: string;
  order: number;
  lessons: Lesson[];
  challenges: string[];
  estimatedMinutes: number;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  content: string;
  order: number;
  algorithmId?: string;
  algorithm?: Algorithm;
  interactiveElements: InteractiveElement[];
  estimatedMinutes: number;
}

export interface InteractiveElement {
  type: 'visualization' | 'quiz' | 'code-editor' | 'trace-explorer';
  config: Record<string, unknown>;
}

export interface UserProgress {
  userId: string;
  learningPathId: string;
  learningPath?: LearningPath;
  completedModules: string[];
  currentModuleId?: string;
  currentLessonId?: string;
  completedLessons: string[];
  completedChallenges: string[];
  totalPoints: number;
  startedAt: string;
  completedAt?: string;
  lastAccessedAt: string;
}

export interface UserStats {
  userId: string;
  totalProjects: number;
  totalRuns: number;
  totalTraces: number;
  challengesCompleted: number;
  challengesAttempted: number;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  favoriteLanguage: Language;
  favoriteCategory: AlgorithmCategory;
  timeSpentMinutes: number;
  lastActiveAt: string;
}

// ============================================================================
// Analytics
// ============================================================================

export interface AnalyticsEvent {
  id: string;
  userId: string;
  eventType: string;
  eventData: Record<string, unknown>;
  sessionId: string;
  timestamp: string;
}

export interface DashboardAnalytics {
  overview: OverviewMetrics;
  activity: ActivityMetrics;
  performance: PerformanceMetrics;
  learning: LearningMetrics;
}

export interface OverviewMetrics {
  totalUsers: number;
  activeUsers: number;
  totalProjects: number;
  totalRuns: number;
  avgSessionDuration: number;
  retentionRate: number;
}

export interface ActivityMetrics {
  runsByDay: TimeSeriesData[];
  runsByLanguage: CategoryData[];
  runsByAlgorithm: CategoryData[];
  errorsByType: CategoryData[];
}

export interface PerformanceMetrics {
  avgExecutionTime: number;
  avgMemoryUsage: number;
  successRate: number;
  timeoutRate: number;
  memoryLimitRate: number;
}

export interface LearningMetrics {
  challengesCompleted: number;
  lessonsCompleted: number;
  avgScore: number;
  completionRate: number;
}

export interface TimeSeriesData {
  date: string;
  value: number;
}

export interface CategoryData {
  category: string;
  value: number;
  percentage: number;
}

// ============================================================================
// Common Enums
// ============================================================================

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

export const LANGUAGES: Language[] = [
  'python',
  'javascript',
  'typescript',
  'cpp',
  'java',
  'dart',
  'go',
  'rust',
  'c',
  'csharp',
];

export const LANGUAGE_DISPLAY_NAMES: Record<Language, string> = {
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
};

export const LANGUAGE_EXTENSIONS: Record<Language, string[]> = {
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
};
