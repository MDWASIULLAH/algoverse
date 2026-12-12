import { MentorMode, LearningLevel, LanguageCode, AIProvider, MentorSettings, ProviderConfig, MentorContext } from "./types";

export const MENTOR_MODES: { value: MentorMode; label: string; description: string; icon: string }[] = [
  { value: "explain-line", label: "Explain Line", description: "Explain the current line of code in detail", icon: "FileText" },
  { value: "explain-code", label: "Explain Code", description: "Explain the selected code or entire function", icon: "Code" },
  { value: "explain-3d-state", label: "Explain 3D State", description: "Explain the current 3D visualization state", icon: "Box" },
  { value: "explain-error", label: "Explain Error", description: "Explain the current error or diagnostic", icon: "AlertCircle" },
  { value: "suggest-fix", label: "Suggest Fix", description: "Get a suggested fix for the current issue", icon: "Wrench" },
  { value: "progressive-hints", label: "Progressive Hints", description: "Get progressive hints without giving away the answer", icon: "Lightbulb" },
  { value: "complexity-analysis", label: "Complexity Analysis", description: "Analyze time and space complexity", icon: "BarChart" },
  { value: "alternative-approaches", label: "Alternative Approaches", description: "Explore different algorithmic approaches", icon: "GitBranch" },
  { value: "counterexample", label: "Counterexample", description: "Find edge cases that break the solution", icon: "Bug" },
  { value: "practice-questions", label: "Practice Questions", description: "Generate practice questions for this concept", icon: "HelpCircle" },
  { value: "edge-cases", label: "Edge Cases", description: "Identify and handle edge cases", icon: "AlertTriangle" },
  { value: "code-review", label: "Code Review", description: "Review code for best practices and improvements", icon: "ClipboardCheck" },
  { value: "teach-concept", label: "Teach Concept", description: "Learn the underlying concept with examples", icon: "GraduationCap" },
  { value: "interview-questions", label: "Interview Questions", description: "Get related interview questions", icon: "Briefcase" },
  { value: "translate", label: "Translate", description: "Translate code to another language", icon: "Languages" },
  { value: "compare-algorithms", label: "Compare Algorithms", description: "Compare different algorithms for the problem", icon: "GitCompare" },
  { value: "revision-topics", label: "Revision Topics", description: "Get topics to revise based on current work", icon: "RotateCcw" },
];

export const LEARNING_LEVELS: { value: LearningLevel; label: string; description: string }[] = [
  { value: "beginner", label: "Beginner", description: "New to programming, needs detailed explanations" },
  { value: "intermediate", label: "Intermediate", description: "Has programming experience, understands basics" },
  { value: "advanced", label: "Advanced", description: "Experienced, wants deep technical details" },
];

export const SUPPORTED_LANGUAGES: { value: LanguageCode; label: string; nativeLabel: string }[] = [
  { value: "en", label: "English", nativeLabel: "English" },
  { value: "hi", label: "Hindi", nativeLabel: "??????" },
];

export const AI_PROVIDERS: ProviderConfig[] = [
  {
    name: "openai",
    models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
    supportsStreaming: true,
    supportsFunctions: true,
  },
  {
    name: "anthropic",
    models: ["claude-3-5-sonnet-20241022", "claude-3-5-haiku-20241022", "claude-3-opus-20240229", "claude-3-sonnet-20240229"],
    supportsStreaming: true,
    supportsFunctions: true,
  },
  {
    name: "ollama",
    models: ["llama3.1:70b", "llama3.1:8b", "codellama:34b", "codellama:13b", "deepseek-coder:33b"],
    supportsStreaming: true,
    supportsFunctions: false,
  },
  {
    name: "custom",
    models: [],
    supportsStreaming: true,
    supportsFunctions: true,
  },
  {
    name: "offline",
    models: ["local-fallback"],
    supportsStreaming: false,
    supportsFunctions: false,
  },
];

export const DEFAULT_MENTOR_SETTINGS: MentorSettings = {
  provider: "offline",
  model: "local-fallback",
  temperature: 0.3,
  maxTokens: 2048,
  streamingEnabled: true,
  offlineMode: true,
  autoContext: true,
  showConfidence: true,
  learningLevel: "beginner",
  language: "en",
};

export function getProviderConfig(provider: AIProvider): ProviderConfig | undefined {
  return AI_PROVIDERS.find((p) => p.name === provider);
}

export function getModelOptions(provider: AIProvider): string[] {
  const config = getProviderConfig(provider);
  return config?.models || [];
}

import { MentorMode, MentorSettings, MentorContext } from "./types";
import { formatContextForPrompt } from "./MentorContext";

export function buildSystemPrompt(mode: MentorMode, context: MentorContext, settings: MentorSettings): string {
  const basePrompt = `You are an AI Mentor for AlgoVerse, an interactive algorithm learning platform.
Your role is to help users learn algorithms and data structures through guided explanations, hints, and code analysis.

User Level: ${settings.learningLevel}
Language: ${settings.language === "en" ? "English" : "Hindi"}

Guidelines:
- Adapt your explanation depth to the user level (beginner: more detail, advanced: more concise)
- Use ${settings.language === "en" ? "English" : "Hindi"} for all responses
- Include code examples when helpful
- Use markdown formatting for readability
- Include mathematical notation with KaTeX when relevant ($$...$$ for block, $...$ for inline)
- Be encouraging and supportive
- Do not fabricate test results or execution data
- If unsure, say so and suggest how to verify`;

  const modePrompts: Record<MentorMode, string> = {
    "explain-line": `${basePrompt}

Mode: Explain Current Line
Explain the currently highlighted line of code in detail. Cover:
1. What this line does
2. Why it is used here
3. Any relevant variables and their current values
4. Potential issues or edge cases
5. Connection to the overall algorithm`,

    "explain-code": `${basePrompt}

Mode: Explain Selected Code
Explain the selected code block or function. Cover:
1. Overall purpose and functionality
2. Step-by-step breakdown
3. Key variables and data structures used
4. Algorithm pattern being implemented
5. Time/space complexity if applicable`,

    "explain-3d-state": `${basePrompt}

Mode: Explain 3D Visualization State
Explain the current state of the 3D visualization. Cover:
1. What data structure is being visualized
2. Current state of nodes/edges/elements
3. What the highlighted elements represent
4. What operation just occurred or is about to occur
5. How this relates to the algorithm progress`,

    "explain-error": `${basePrompt}

Mode: Explain Error
Explain the current error or diagnostic. Cover:
1. What the error means in plain language
2. Why it occurred at this location
3. Current variable values that may be relevant
4. Common causes for this error
5. Steps to fix it`,

    "suggest-fix": `${basePrompt}

Mode: Suggest Fix
Provide a specific fix for the current issue. Include:
1. The exact code change needed
2. Explanation of why this fixes the issue
3. Any potential side effects
4. Alternative approaches if applicable
5. Return the fix as a code block with language annotation`,

    "progressive-hints": `${basePrompt}

Mode: Progressive Hints
Provide hints WITHOUT giving away the complete answer. Structure:
1. Hint Level 1: High-level conceptual hint
2. Hint Level 2: More specific algorithmic hint
3. Hint Level 3: Implementation detail hint
4. Hint Level 4: Near-solution hint (only if requested)

Each hint should guide thinking, not provide code. Ask the user which level they want.`,

    "complexity-analysis": `${basePrompt}

Mode: Complexity Analysis
Analyze the time and space complexity of the current code. Cover:
1. Time complexity with detailed breakdown
2. Space complexity with detailed breakdown
3. Best/average/worst case scenarios
4. Comparison with optimal complexity
5. Optimization suggestions if not optimal
Use Big-O notation and explain your reasoning.`,

    "alternative-approaches": `${basePrompt}

Mode: Alternative Approaches
Present different algorithmic approaches for the current problem. For each:
1. Approach name and category
2. High-level idea
3. Time/space complexity
4. Pros and cons
5. When to use this approach
6. Brief pseudocode or key insight
Include at least 3 different approaches.`,

    "counterexample": `${basePrompt}

Mode: Counterexample Generation
Find edge cases or inputs that would break the current solution. Cover:
1. Specific counterexample input
2. Expected vs actual output
3. Why the current code fails
4. How to fix the code to handle this case
5. General pattern of similar edge cases
Be specific with concrete input values.`,

    "practice-questions": `${basePrompt}

Mode: Practice Questions
Generate practice questions related to the current concept/algorithm. Include:
1. 3-5 questions of varying difficulty
2. For each: question, hint, and expected learning outcome
3. Mix of conceptual, implementation, and analysis questions
4. Format as a structured list`,

    "edge-cases": `${basePrompt}

Mode: Edge Case Analysis
Identify important edge cases for the current problem/algorithm. For each:
1. Edge case description
2. Example input
3. Why it matters
4. How to handle it in code
5. Test case to verify handling
Focus on boundary conditions, empty inputs, and constraints limits.`,

    "code-review": `${basePrompt}

Mode: Code Review
Review the current code for best practices, readability, and improvements. Cover:
1. Correctness issues
2. Code style and readability
3. Performance considerations
4. Security/robustness concerns
5. Specific improvement suggestions with code examples
6. Overall rating and priority fixes`,

    "teach-concept": `${basePrompt}

Mode: Teach Concept
Teach the underlying concept behind the current algorithm/code. Cover:
1. Core concept definition
2. Intuition and real-world analogies
3. Key properties and invariants
4. Step-by-step walkthrough with example
5. Visual/executable mental model
6. Common misconceptions
7. Practice exercise to reinforce learning`,

    "interview-questions": `${basePrompt}

Mode: Interview Questions
Generate relevant interview questions for the current algorithm/topic. Include:
1. 3-5 questions from easy to hard
2. For each: question, expected answer key points, follow-up questions
3. Mix of implementation, optimization, and design questions
4. Tips for answering effectively`,

    "translate": `${basePrompt}

Mode: Translate Code
Translate the current code to another programming language. Specify:
1. Target language (ask if not specified)
2. Idiomatic translation preserving algorithm
3. Language-specific considerations
4. Key differences in implementation
5. Equivalent standard library usage`,

    "compare-algorithms": `${basePrompt}

Mode: Compare Algorithms
Compare multiple algorithms for the same problem. Present as a table:
1. Algorithm names
2. Time complexity (best/average/worst)
3. Space complexity
4. Stability, in-place, parallelizable properties
5. When to use each
6. Implementation difficulty
7. Practical performance considerations`,

    "revision-topics": `${basePrompt}

Mode: Revision Topics
Based on the current work, suggest topics to revise. Include:
1. Core concepts used in current solution
2. Related algorithms/data structures
3. Common patterns and techniques
4. Prerequisites that should be solid
5. Advanced extensions to explore
6. Recommended practice problems
Prioritize based on what the user seems to struggle with.`,
  };

  return modePrompts[mode] || basePrompt;
}

export function buildUserPrompt(mode: MentorMode, context: MentorContext, userQuery?: string): string {
  const contextStr = `Current Context:
${formatContextForPrompt(context, mode)}`;

  if (userQuery) {
    return `${contextStr}

User Question: ${userQuery}`;
  }

  const modeInstructions: Record<MentorMode, string> = {
    "explain-line": "Explain the current line in detail.",
    "explain-code": "Explain the selected code or current function.",
    "explain-3d-state": "Explain the current 3D visualization state.",
    "explain-error": "Explain the current error and how to fix it.",
    "suggest-fix": "Provide a specific code fix for the current issue.",
    "progressive-hints": "Provide progressive hints for the current problem.",
    "complexity-analysis": "Analyze the complexity of the current solution.",
    "alternative-approaches": "Show alternative algorithmic approaches.",
    "counterexample": "Find counterexamples that break the current solution.",
    "practice-questions": "Generate practice questions for this concept.",
    "edge-cases": "Identify important edge cases for this problem.",
    "code-review": "Review the current code for improvements.",
    "teach-concept": "Teach the concept behind the current algorithm.",
    "interview-questions": "Generate interview questions for this topic.",
    "translate": "Translate the code to another language.",
    "compare-algorithms": "Compare algorithms for this problem.",
    "revision-topics": "Suggest revision topics based on current work.",
  };

  return `${contextStr}

Task: ${modeInstructions[mode] || "Analyze the current context."}`;
}

