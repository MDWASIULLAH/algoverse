export type LearningMode = "predict" | "bug-detective" | "algorithm-race" | "memory-lab";

export type PredictionType = "next-line" | "variable-value" | "branch-outcome" | "loop-iterations" | "final-output" | "complexity";

export interface PredictionQuestion {
  id: string;
  type: PredictionType;
  question: string;
  context: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  timestamp: Date;
}

export interface PredictionAttempt {
  questionId: string;
  userAnswer: number;
  isCorrect: boolean;
  timeTakenMs: number;
  timestamp: Date;
}

export interface BugDetectiveChallenge {
  id: string;
  title: string;
  description: string;
  buggyCode: string;
  language: string;
  bugs: BugInfo[];
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  hints: string[];
  solution: string;
  explanation: string;
}

export interface BugInfo {
  line: number;
  type: "logic" | "syntax" | "runtime" | "performance" | "security";
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  fix: string;
}

export interface BugDetectiveAttempt {
  challengeId: string;
  foundBugs: number[];
  timeTakenMs: number;
  score: number;
  timestamp: Date;
}

export interface AlgorithmRaceEntry {
  id: string;
  name: string;
  code: string;
  language: string;
  timeComplexity: string;
  spaceComplexity: string;
  description: string;
}

export interface AlgorithmRaceResult {
  entryId: string;
  inputSize: number;
  runtimeMs: number;
  memoryKb: number;
  correct: boolean;
  output: string;
}

export interface AlgorithmRaceComparison {
  problemId: string;
  entries: AlgorithmRaceEntry[];
  results: AlgorithmRaceResult[];
  winner: string;
  analysis: string;
}

export interface MemoryLabSnapshot {
  id: string;
  timestamp: number;
  heapUsed: number;
  heapTotal: number;
  external: number;
  rss: number;
  arrayBuffers: number;
  gcEvents: GCEvent[];
}

export interface GCEvent {
  type: "scavenge" | "mark-sweep" | "incremental" | "weak";
  durationMs: number;
  freedBytes: number;
  timestamp: number;
}

export interface MemoryLabExperiment {
  id: string;
  name: string;
  code: string;
  language: string;
  snapshots: MemoryLabSnapshot[];
  allocatedObjects: AllocatedObject[];
  leaks: MemoryLeak[];
}

export interface AllocatedObject {
  id: string;
  type: string;
  size: number;
  count: number;
  retainedSize: number;
  stackTrace?: string;
}

export interface MemoryLeak {
  objectId: string;
  growthRate: number;
  suspectedCause: string;
  stackTrace?: string;
}

export interface LearningProgress {
  userId: string;
  topic: string;
  masteryLevel: number;
  predictionsCorrect: number;
  predictionsTotal: number;
  bugsFound: number;
  bugsTotal: number;
  racesCompleted: number;
  memoryExperiments: number;
  lastPracticed: Date;
  weakAreas: string[];
  strongAreas: string[];
}

export interface LearningSession {
  id: string;
  mode: LearningMode;
  startTime: Date;
  endTime?: Date;
  questionsAttempted: number;
  correctAnswers: number;
  score: number;
  metadata: Record<string, unknown>;
}

export interface MasteryTopic {
  topic: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  questionsAnswered: number;
  correctRate: number;
  lastReviewed: Date;
}

export interface LearningState {
  currentMode: LearningMode | null;
  activePrediction: PredictionQuestion | null;
  predictionHistory: PredictionAttempt[];
  activeBugChallenge: BugDetectiveChallenge | null;
  bugAttempts: BugDetectiveAttempt[];
  activeRace: AlgorithmRaceComparison | null;
  raceHistory: AlgorithmRaceComparison[];
  activeMemoryExperiment: MemoryLabExperiment | null;
  memoryExperiments: MemoryLabExperiment[];
  progress: LearningProgress[];
  sessions: LearningSession[];
  mastery: MasteryTopic[];
  isLoading: boolean;
  error: string | null;
}

export interface PredictBeforeExecuteProps {
  question: PredictionQuestion;
  onAnswer: (answer: number) => void;
  onNext: () => void;
  showExplanation: boolean;
  className?: string;
}

export interface BugDetectiveProps {
  challenge: BugDetectiveChallenge;
  onSubmit: (foundBugs: number[]) => void;
  onHint: (level: number) => void;
  className?: string;
}

export interface AlgorithmRaceProps {
  comparison: AlgorithmRaceComparison;
  onRun: (entryId: string) => void;
  className?: string;
}

export interface MemoryLabProps {
  experiment: MemoryLabExperiment | null;
  onStart: (code: string, language: string) => void;
  onSnapshot: () => void;
  className?: string;
}

export interface LearningDashboardProps {
  className?: string;
}

