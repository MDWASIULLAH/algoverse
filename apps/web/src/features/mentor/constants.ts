import { MentorMode, MentorContext, MentorResponse, MentorSettings, AIProvider, ProviderConfig, PromptTemplate, LearningLevel, LanguageCode } from "./types";

export const MENTOR_MODES: { value: MentorMode; label: string; description: string; icon: string }[] = [
  { value: "explain-line", label: "Explain Line", description: "Explain the current line of code in detail", icon: "FileText" },
  { value: "explain-code", label: "Explain Code", description: "Explain the selected code block or function", icon: "Code" },
  { value: "explain-3d-state", label: "Explain 3D State", description: "Explain the current 3D visualization state", icon: "Cube" },
  { value: "explain-error", label: "Explain Error", description: "Explain the current error or exception", icon: "AlertCircle" },
  { value: "suggest-fix", label: "Suggest Fix", description: "Get a suggested fix for the current issue", icon: "Wrench" },
  { value: "progressive-hints", label: "Progressive Hints", description: "Get progressive hints without spoiling the solution", icon: "Lightbulb" },
  { value: "complexity-analysis", label: "Complexity Analysis", description: "Analyze time and space complexity", icon: "ChartLine" },
  { value: "alternative-approaches", label: "Alternative Approaches", description: "Explore alternative algorithms or solutions", icon: "GitBranch" },
  { value: "counterexample", label: "Counterexample", description: "Find a counterexample for the current approach", icon: "Search" },
  { value: "practice-questions", label: "Practice Questions", description: "Generate practice questions for this topic", icon: "HelpCircle" },
  { value: "edge-cases", label: "Edge Cases", description: "Identify edge cases to consider", icon: "AlertTriangle" },
  { value: "code-review", label: "Code Review", description: "Get a code review with suggestions", icon: "ClipboardCheck" },
  { value: "teach-concept", label: "Teach Concept", description: "Learn the underlying concept in depth", icon: "GraduationCap" },
  { value: "interview-questions", label: "Interview Questions", description: "Get interview-style questions for this topic", icon: "Briefcase" },
  { value: "translate", label: "Translate", description: "Translate code to another language", icon: "Languages" },
  { value: "compare-algorithms", label: "Compare Algorithms", description: "Compare different algorithms for the same problem", icon: "GitCompare" },
  { value: "revision-topics", label: "Revision Topics", description: "Get topics to revise based on current work", icon: "RotateCcw" },
];

export const LEARNING_LEVELS: { value: LearningLevel; label: string; description: string }[] = [
  { value: "beginner", label: "Beginner", description: "New to programming, needs detailed explanations" },
  { value: "intermediate", label: "Intermediate", description: "Comfortable with basics, wants deeper understanding" },
  { value: "advanced", label: "Advanced", description: "Experienced, wants expert insights and optimizations" },
];

export const LANGUAGES: { value: LanguageCode; label: string; nativeLabel: string }[] = [
  { value: "en", label: "English", nativeLabel: "English" },
  { value: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
];

export const AI_PROVIDERS: Record<AIProvider, ProviderConfig> = {
  openai: {
    name: "openai",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
    supportsStreaming: true,
    supportsFunctions: true,
  },
  anthropic: {
    name: "anthropic",
    models: ["claude-3-5-sonnet-20241022", "claude-3-5-haiku-20241022", "claude-3-opus-20240229"],
    supportsStreaming: true,
    supportsFunctions: true,
  },
  ollama: {
    name: "ollama",
    baseUrl: "http://localhost:11434",
    models: ["llama3.1:8b", "llama3.1:70b", "codellama:13b", "mistral:7b", "qwen2.5-coder:7b"],
    supportsStreaming: true,
    supportsFunctions: false,
  },
  custom: {
    name: "custom",
    models: [],
    supportsStreaming: false,
    supportsFunctions: false,
  },
  offline: {
    name: "offline",
    models: ["local-fallback"],
    supportsStreaming: false,
    supportsFunctions: false,
  },
};

export const DEFAULT_SETTINGS: MentorSettings = {
  provider: "offline",
  model: "local-fallback",
  temperature: 0.3,
  maxTokens: 2048,
  streamingEnabled: true,
  offlineMode: false,
  autoContext: true,
  showConfidence: true,
  learningLevel: "intermediate",
  language: "en",
};

export function getModeInfo(mode: MentorMode) {
  return MENTOR_MODES.find((m) => m.value === mode);
}

export function getProviderConfig(provider: AIProvider): ProviderConfig {
  return AI_PROVIDERS[provider];
}

export function getAvailableModels(provider: AIProvider): string[] {
  return AI_PROVIDERS[provider]?.models || [];
}