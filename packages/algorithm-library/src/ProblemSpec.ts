import { TestCase, TestCaseStatus, TestResult, ProblemSpec as ProblemSpecType } from "./TestEngine";

export interface DetailedTestResult extends TestResult {
  diff?: DiffResult;
  score: number;
}

export interface DiffResult {
  type: "exact" | "whitespace" | "numeric" | "order" | "missing" | "extra";
  message: string;
  expectedLine?: string;
  actualLine?: string;
  lineNumber?: number;
}

export function computeDiff(expected: string, actual: string): DiffResult {
  const normExpected = expected.trim();
  const normActual = actual.trim();

  if (normExpected === normActual) {
    return { type: "exact", message: "Outputs match exactly" };
  }

  const expLines = normExpected.split("\n").map((l) => l.trim()).filter(Boolean);
  const actLines = normActual.split("\n").map((l) => l.trim()).filter(Boolean);

  if (expLines.length === actLines.length) {
    for (let i = 0; i < expLines.length; i++) {
      if (expLines[i] !== actLines[i]) {
        const numExp = parseFloat(expLines[i]);
        const numAct = parseFloat(actLines[i]);
        if (!isNaN(numExp) && !isNaN(numAct)) {
          return {
            type: "numeric",
            message: `Numeric difference at line ${i + 1}: expected ${numExp}, got ${numAct}`,
            expectedLine: expLines[i],
            actualLine: actLines[i],
            lineNumber: i + 1,
          };
        }
        return {
          type: "exact",
          message: `Difference at line ${i + 1}`,
          expectedLine: expLines[i],
          actualLine: actLines[i],
          lineNumber: i + 1,
        };
      }
    }
  }

  if (expLines.length < actLines.length) {
    return {
      type: "extra",
      message: `Extra output lines (expected ${expLines.length}, got ${actLines.length})`,
    };
  }

  if (expLines.length > actLines.length) {
    return {
      type: "missing",
      message: `Missing output lines (expected ${expLines.length}, got ${actLines.length})`,
    };
  }

  const expSet = new Set(expLines);
  const actSet = new Set(actLines);
  if (expSet.size === actSet.size && [...expSet].every((v) => actSet.has(v))) {
    return { type: "order", message: "Output lines match but in different order" };
  }

  return { type: "exact", message: "Outputs differ" };
}

export function calculateScore(results: TestResult[], testCases: TestCase[]): number {
  if (testCases.length === 0) return 0;

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const testCase of testCases) {
    const result = results.find((r) => r.testCaseId === testCase.id);
    totalWeight += testCase.weight;

    if (result && result.status === "passed") {
      earnedWeight += testCase.weight;
    } else if (result && result.status === "failed") {
      // Partial credit for failed tests? No, keep it binary for now
    }
  }

  return totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
}

export function determineOverallStatus(results: TestResult[]): TestCaseStatus {
  if (results.length === 0) return "error";

  const statuses = results.map((r) => r.status);

  if (statuses.includes("compile-error")) return "compile-error";
  if (statuses.includes("timeout")) return "timeout";
  if (statuses.includes("memory-limit")) return "memory-limit";
  if (statuses.includes("runtime-error")) return "runtime-error";
  if (statuses.includes("error")) return "error";
  if (statuses.includes("failed")) return "failed";

  return "passed";
}

export interface ProblemSpec extends ProblemSpecType {
  metadata?: {
    author?: string;
    source?: string;
    tags?: string[];
    companies?: string[];
    relatedTopics?: string[];
  };
}

export const SAMPLE_PROBLEMS: ProblemSpec[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: "easy",
    constraints: `\`2 <= nums.length <= 10^4\`
\`-10^9 <= nums[i] <= 10^9\`
\`-10^9 <= target <= 10^9\`
Only one valid answer exists.`,
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] == 9" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
      { input: "nums = [3,3], target = 6", output: "[0,1]" },
    ],
    testCases: [],
    starterCode: {
      python: "def twoSum(nums: List[int], target: int) -> List[int]:\n    pass",
      javascript: "function twoSum(nums, target) {\n    // Your code here\n}",
      typescript: "function twoSum(nums: number[], target: number): number[] {\n    // Your code here\n}",
      cpp: "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Your code here\n    }\n};",
      java: "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n    }\n}",
    },
    hints: [
      { level: 1, content: "Try using a hash map to store values and their indices.", unlocked: true },
      { level: 2, content: "For each number, check if (target - number) exists in the map.", unlocked: false },
      { level: 3, content: "Build the map as you iterate to avoid using the same element twice.", unlocked: false },
    ],
    timeLimitMs: 1000,
    memoryLimitKb: 65536,
    allowedLanguages: ["python", "javascript", "typescript", "cpp", "java", "go", "rust", "c", "csharp"],
    metadata: {
      author: "AlgoVerse",
      tags: ["array", "hash-table"],
      companies: ["Google", "Amazon", "Microsoft", "Facebook", "Apple"],
      relatedTopics: ["hash-map", "two-pointers"],
    },
  },
  {
    id: "reverse-linked-list",
    title: "Reverse Linked List",
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
    difficulty: "easy",
    constraints: `\`The number of nodes in the list is the range [0, 5000].\`
\`-5000 <= Node.val <= 5000\``,
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
      { input: "head = [1,2]", output: "[2,1]" },
      { input: "head = []", output: "[]" },
    ],
    testCases: [],
    starterCode: {
      python: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        pass",
      javascript: "/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\nfunction reverseList(head) {\n    // Your code here\n}",
    },
    hints: [
      { level: 1, content: "Use three pointers: prev, curr, next.", unlocked: true },
      { level: 2, content: "Iterate through the list, reversing the next pointer at each step.", unlocked: false },
      { level: 3, content: "Recursive approach: reverse the rest of the list, then fix the pointers.", unlocked: false },
    ],
    timeLimitMs: 1000,
    memoryLimitKb: 65536,
    allowedLanguages: ["python", "javascript", "typescript", "cpp", "java", "go", "rust", "c", "csharp"],
    metadata: {
      tags: ["linked-list", "recursion"],
      companies: ["Amazon", "Microsoft", "Google"],
      relatedTopics: ["pointers", "iteration"],
    },
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: "easy",
    constraints: `\`1 <= s.length <= 10^4\`
\`s\` consists of parentheses only \`'()[]{}'\`.`,
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
    ],
    testCases: [],
    starterCode: {
      python: "class Solution:\n    def isValid(self, s: str) -> bool:\n        pass",
      javascript: "function isValid(s) {\n    // Your code here\n}",
    },
    hints: [
      { level: 1, content: "Use a stack to track opening brackets.", unlocked: true },
      { level: 2, content: "When you see a closing bracket, check if it matches the top of the stack.", unlocked: false },
      { level: 3, content: "If stack is empty at the end, all brackets were matched.", unlocked: false },
    ],
    timeLimitMs: 1000,
    memoryLimitKb: 65536,
    allowedLanguages: ["python", "javascript", "typescript", "cpp", "java", "go", "rust", "c", "csharp"],
    metadata: {
      tags: ["string", "stack"],
      companies: ["Google", "Amazon", "Microsoft"],
      relatedTopics: ["brackets", "parsing"],
    },
  },
];

export function getProblemSpec(id: string): ProblemSpec | undefined {
  return SAMPLE_PROBLEMS.find((p) => p.id === id);
}

export function getAllProblemSpecs(): ProblemSpec[] {
  return SAMPLE_PROBLEMS;
}

export function validateProblemSpec(spec: ProblemSpec): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!spec.id) errors.push("Missing problem ID");
  if (!spec.title) errors.push("Missing problem title");
  if (!spec.description) errors.push("Missing problem description");
  if (!spec.difficulty) errors.push("Missing difficulty");
  if (!spec.constraints) errors.push("Missing constraints");
  if (!spec.examples || spec.examples.length === 0) errors.push("At least one example required");
  if (!spec.starterCode || Object.keys(spec.starterCode).length === 0) errors.push("Starter code required for at least one language");
  if (!spec.timeLimitMs || spec.timeLimitMs <= 0) errors.push("Invalid time limit");
  if (!spec.memoryLimitKb || spec.memoryLimitKb <= 0) errors.push("Invalid memory limit");
  if (!spec.allowedLanguages || spec.allowedLanguages.length === 0) errors.push("At least one allowed language required");

  return { valid: errors.length === 0, errors };
}
