export type Difficulty = "easy" | "medium" | "hard" | "expert";

export type ProblemStatus = "unsolved" | "attempted" | "solved" | "mastered";

export type TestCaseStatus = "passed" | "failed" | "error" | "timeout" | "memory-limit" | "output-limit" | "compile-error" | "runtime-error";

export type SubmissionStatus = 
  | "pending"
  | "running"
  | "accepted"
  | "wrong-answer"
  | "compile-error"
  | "runtime-error"
  | "time-limit-exceeded"
  | "memory-limit-exceeded"
  | "output-limit-exceeded"
  | "internal-error";

export interface Problem {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  topics: string[];
  tags: string[];
  constraints: string;
  examples: Example[];
  starterCode: Record<string, string>;
  hints: Hint[];
  editorial?: Editorial;
  relatedProblems: string[];
  relatedLabs: string[];
  stats: ProblemStats;
  createdAt: string;
  updatedAt: string;
  license?: "cc-by-sa" | "mit" | "custom";
}

export interface Example {
  input: string;
  output: string;
  explanation?: string;
}

export interface Hint {
  level: number;
  content: string;
  unlocked: boolean;
}

export interface Editorial {
  explanation: string;
  complexity: {
    time: string;
    space: string;
  };
  approach: string[];
  referenceCode: Record<string, string>;
  videoUrl?: string;
}

export interface ProblemStats {
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  averageTimeMs: number;
  averageMemoryKb: number;
}

export interface TestCase {
  id: string;
  name: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  weight: number;
  timeoutMs: number;
  memoryLimitKb: number;
}

export interface ProblemSpec {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  constraints: string;
  examples: Example[];
  testCases: TestCase[];
  starterCode: Record<string, string>;
  hints: Hint[];
  timeLimitMs: number;
  memoryLimitKb: number;
  allowedLanguages: string[];
}

export interface Submission {
  id: string;
  problemId: string;
  userId: string;
  code: string;
  language: string;
  status: SubmissionStatus;
  score: number;
  testResults: TestResult[];
  runtimeMs: number;
  memoryKb: number;
  submittedAt: string;
  compileOutput?: string;
}

export interface TestResult {
  testCaseId: string;
  name: string;
  status: TestCaseStatus;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  runtimeMs: number;
  memoryKb: number;
  errorMessage?: string;
  stackTrace?: string;
}

export interface SubmissionHistoryItem {
  id: string;
  problemId: string;
  problemTitle: string;
  status: SubmissionStatus;
  language: string;
  score: number;
  runtimeMs: number;
  memoryKb: number;
  submittedAt: string;
  codePreview: string;
}

export interface PracticeFilters {
  search: string;
  difficulties: Difficulty[];
  topics: string[];
  statuses: ProblemStatus[];
  tags: string[];
  sortBy: "title" | "difficulty" | "acceptance" | "submissions" | "recent";
  sortOrder: "asc" | "desc";
}

export interface PracticeState {
  problems: Problem[];
  filteredProblems: Problem[];
  currentProblem: Problem | null;
  filters: PracticeFilters;
  isLoading: boolean;
  error: string | null;
  submissions: SubmissionHistoryItem[];
  currentSubmission: Submission | null;
  testResults: TestResult[];
  isSubmitting: boolean;
  showEditorial: boolean;
  activeHintLevel: number;
}

export interface ProblemArenaProps {
  className?: string;
  initialFilters?: Partial<PracticeFilters>;
}

export interface ProblemDetailProps {
  problem: Problem;
  className?: string;
  onSubmit?: (code: string, language: string) => void;
  onRun?: (code: string, language: string, customInput?: string) => void;
}

export interface ProblemListProps {
  problems: Problem[];
  filters: PracticeFilters;
  onFiltersChange: (filters: Partial<PracticeFilters>) => void;
  selectedProblem: Problem | null;
  onProblemSelect: (problem: Problem) => void;
  className?: string;
}

export interface TestCaseRunnerProps {
  problem: Problem;
  code: string;
  language: string;
  onRun: (customInput?: string) => void;
  onSubmit: () => void;
  isRunning: boolean;
  testResults: TestResult[];
  className?: string;
}

export interface SubmissionHistoryProps {
  submissions: SubmissionHistoryItem[];
  onSubmissionSelect: (submission: SubmissionHistoryItem) => void;
  className?: string;
}