import { useCallback, useEffect } from "react";
import { Problem, ProblemSpec, Submission, TestResult, PracticeFilters, Difficulty, ProblemStatus } from "./types";
import { usePracticeStore, usePracticeActions } from "../stores/practiceStore";
export { usePracticeActions } from "../stores/practiceStore";
import { apiClient } from "@stores/apiClient";

const SAMPLE_PROBLEMS: Problem[] = [
  {
    id: "1",
    slug: "two-sum",
    title: "Two Sum",
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
    difficulty: "easy",
    topics: ["array", "hash-table"],
    tags: ["two-pointers", "hash-map"],
    constraints: `\`2 <= nums.length <= 10^4\`
\`-10^9 <= nums[i] <= 10^9\`
\`-10^9 <= target <= 10^9\`
Only one valid answer exists.`,
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "nums[0] + nums[1] == 9" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
      { input: "nums = [3,3], target = 6", output: "[0,1]" },
    ],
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
    editorial: {
      explanation: "Use a hash map to store each number's index. For each number, check if the complement (target - num) exists in the map.",
      complexity: { time: "O(n)", space: "O(n)" },
      approach: ["Iterate through the array", "For each number, calculate complement", "Check if complement exists in map", "If yes, return indices", "Otherwise, add current number to map"],
      referenceCode: {
        python: "def twoSum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []",
      },
    },
    relatedProblems: ["3sum", "4sum", "two-sum-ii"],
    relatedLabs: ["hash-table-visualization"],
    stats: {
      totalSubmissions: 1250000,
      acceptedSubmissions: 625000,
      acceptanceRate: 50.0,
      averageTimeMs: 45,
      averageMemoryKb: 15200,
    },
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    status: "unsolved",
  },
  {
    id: "2",
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    description: `Given the head of a singly linked list, reverse the list, and return the reversed list.`,
    difficulty: "easy",
    topics: ["linked-list", "recursion"],
    tags: ["pointers", "iteration"],
    constraints: `\`The number of nodes in the list is the range [0, 5000].\`
\`-5000 <= Node.val <= 5000\``,
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
      { input: "head = [1,2]", output: "[2,1]" },
      { input: "head = []", output: "[]" },
    ],
    starterCode: {
      python: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:\n        pass",
      javascript: "/**\n * Definition for singly-linked list.\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\nfunction reverseList(head) {\n    // Your code here\n}",
    },
    hints: [
      { level: 1, content: "Use three pointers: prev, curr, next.", unlocked: true },
      { level: 2, content: "Iterate through the list, reversing the next pointer at each step.", unlocked: false },
      { level: 3, content: "Recursive approach: reverse the rest of the list, then fix the pointers.", unlocked: false },
    ],
    editorial: {
      explanation: "Iterate through the list with three pointers. At each step, reverse the next pointer to point to the previous node.",
      complexity: { time: "O(n)", space: "O(1)" },
      approach: ["Initialize prev = null, curr = head", "While curr exists: save next, reverse pointer, move prev and curr", "Return prev as new head"],
      referenceCode: {
        python: "def reverseList(self, head):\n    prev = None\n    curr = head\n    while curr:\n        next_node = curr.next\n        curr.next = prev\n        prev = curr\n        curr = next_node\n    return prev",
      },
    },
    relatedProblems: ["reverse-linked-list-ii", "palindrome-linked-list"],
    relatedLabs: ["linked-list-visualization"],
    stats: {
      totalSubmissions: 890000,
      acceptedSubmissions: 534000,
      acceptanceRate: 60.0,
      averageTimeMs: 38,
      averageMemoryKb: 18400,
    },
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    status: "unsolved",
  },
  {
    id: "3",
    slug: "valid-parentheses",
    title: "Valid Parentheses",
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    difficulty: "easy",
    topics: ["string", "stack"],
    tags: ["brackets", "parsing"],
    constraints: `\`1 <= s.length <= 10^4\`
\`s\` consists of parentheses only \`'()[]{}'\`.`,
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
    ],
    starterCode: {
      python: "class Solution:\n    def isValid(self, s: str) -> bool:\n        pass",
      javascript: "function isValid(s) {\n    // Your code here\n}",
    },
    hints: [
      { level: 1, content: "Use a stack to track opening brackets.", unlocked: true },
      { level: 2, content: "When you see a closing bracket, check if it matches the top of the stack.", unlocked: false },
      { level: 3, content: "If stack is empty at the end, all brackets were matched.", unlocked: false },
    ],
    editorial: {
      explanation: "Use a stack to track opening brackets. When encountering a closing bracket, verify it matches the most recent opening bracket.",
      complexity: { time: "O(n)", space: "O(n)" },
      approach: ["Initialize empty stack", "For each char: if opening, push; if closing, check top matches", "Return true if stack empty at end"],
      referenceCode: {
        python: "def isValid(self, s):\n    stack = []\n    mapping = {')': '(', '}': '{', ']': '['}\n    for char in s:\n        if char in mapping:\n            if not stack or stack.pop() != mapping[char]:\n                return False\n        else:\n            stack.append(char)\n    return not stack",
      },
    },
    relatedProblems: ["generate-parentheses", "longest-valid-parentheses"],
    relatedLabs: ["stack-visualization"],
    stats: {
      totalSubmissions: 1100000,
      acceptedSubmissions: 440000,
      acceptanceRate: 40.0,
      averageTimeMs: 32,
      averageMemoryKb: 14800,
    },
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    status: "unsolved",
  },
  {
    id: "4",
    slug: "merge-two-sorted-lists",
    title: "Merge Two Sorted Lists",
    description: `You are given the heads of two sorted linked lists \`list1\` and \`list2\`. Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.

Return the head of the merged linked list.`,
    difficulty: "easy",
    topics: ["linked-list", "recursion"],
    tags: ["merge", "sorted"],
    constraints: `\`The number of nodes in both lists is in the range [0, 50].\`
\`-100 <= Node.val <= 100\`
Both \`list1\` and \`list2\` are sorted in non-decreasing order.`,
    examples: [
      { input: "list1 = [1,2,4], list2 = [1,3,4]", output: "[1,1,2,3,4,4]" },
      { input: "list1 = [], list2 = []", output: "[]" },
      { input: "list1 = [], list2 = [0]", output: "[0]" },
    ],
    starterCode: {
      python: "# Definition for singly-linked list.\n# class ListNode:\n#     def __init__(self, val=0, next=None):\n#         self.val = val\n#         self.next = next\nclass Solution:\n    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:\n        pass",
    },
    hints: [
      { level: 1, content: "Use a dummy head to simplify the merge logic.", unlocked: true },
      { level: 2, content: "Compare the heads of both lists, attach the smaller one.", unlocked: false },
      { level: 3, content: "When one list is exhausted, attach the remainder of the other.", unlocked: false },
    ],
    editorial: {
      explanation: "Use a dummy node and a tail pointer. Compare the heads of both lists and attach the smaller node to the tail.",
      complexity: { time: "O(n+m)", space: "O(1)" },
      approach: ["Create dummy head", "Iterate while both lists have nodes", "Attach smaller node to tail", "Attach remaining nodes"],
      referenceCode: {
        python: "def mergeTwoLists(self, list1, list2):\n    dummy = ListNode()\n    tail = dummy\n    while list1 and list2:\n        if list1.val < list2.val:\n            tail.next = list1\n            list1 = list1.next\n        else:\n            tail.next = list2\n            list2 = list2.next\n        tail = tail.next\n    tail.next = list1 or list2\n    return dummy.next",
      },
    },
    relatedProblems: ["merge-k-sorted-lists", "sort-list"],
    relatedLabs: ["linked-list-visualization"],
    stats: {
      totalSubmissions: 750000,
      acceptedSubmissions: 450000,
      acceptanceRate: 60.0,
      averageTimeMs: 42,
      averageMemoryKb: 16200,
    },
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    status: "unsolved",
  },
  {
    id: "5",
    slug: "maximum-subarray",
    title: "Maximum Subarray",
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.`,
    difficulty: "medium",
    topics: ["array", "dynamic-programming", "divide-and-conquer"],
    tags: ["kadane", "maximum-sum"],
    constraints: `\`1 <= nums.length <= 10^5\`
\`-10^4 <= nums[i] <= 10^4\``,
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "[4,-1,2,1] has the largest sum = 6." },
      { input: "nums = [1]", output: "1" },
      { input: "nums = [5,4,-1,7,8]", output: "23" },
    ],
    starterCode: {
      python: "class Solution:\n    def maxSubArray(self, nums: List[int]) -> int:\n        pass",
    },
    hints: [
      { level: 1, content: "Kadane's algorithm: track the maximum sum ending at each position.", unlocked: true },
      { level: 2, content: "At each index, either extend the previous subarray or start fresh.", unlocked: false },
      { level: 3, content: "Divide and conquer approach: split array, find max in left, right, and crossing.", unlocked: false },
    ],
    editorial: {
      explanation: "Kadane's algorithm maintains the maximum subarray sum ending at each position. Either extend the previous subarray or start a new one.",
      complexity: { time: "O(n)", space: "O(1)" },
      approach: ["Initialize max_sum and current_sum to first element", "For each element: current_sum = max(num, current_sum + num)", "Update max_sum = max(max_sum, current_sum)"],
      referenceCode: {
        python: "def maxSubArray(self, nums):\n    max_sum = current_sum = nums[0]\n    for num in nums[1:]:\n        current_sum = max(num, current_sum + num)\n        max_sum = max(max_sum, current_sum)\n    return max_sum",
      },
    },
    relatedProblems: ["maximum-product-subarray", "best-time-to-buy-and-sell-stock"],
    relatedLabs: ["array-visualization"],
    stats: {
      totalSubmissions: 980000,
      acceptedSubmissions: 490000,
      acceptanceRate: 50.0,
      averageTimeMs: 48,
      averageMemoryKb: 15600,
    },
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    status: "unsolved",
  },
];

export function useProblems() {
  const { problems, filteredProblems, isLoading, error, setProblems, setLoading, setError, applyFilters } = usePracticeStore();

  const loadProblems = useCallback(async () => {
    if (problems.length > 0) return;
    
    setLoading(true);
    try {
      // In production, fetch from API
      // const response = await apiClient.get<Problem[]>("/problems");
      // setProblems(response.data);
      
      // For now, use sample data
      setProblems(SAMPLE_PROBLEMS);
      applyFilters();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load problems");
    } finally {
      setLoading(false);
    }
  }, [problems.length, setProblems, setLoading, setError, applyFilters]);

  const getProblemBySlug = useCallback(
    (slug: string) => {
      return problems.find((p) => p.slug === slug);
    },
    [problems]
  );

  const getProblemById = useCallback(
    (id: string) => {
      return problems.find((p) => p.id === id);
    },
    [problems]
  );

  const getTopics = useCallback(() => {
    const topics = new Set<string>();
    problems.forEach((p) => p.topics.forEach((t) => topics.add(t)));
    return Array.from(topics).sort();
  }, [problems]);

  const getTags = useCallback(() => {
    const tags = new Set<string>();
    problems.forEach((p) => p.tags.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [problems]);

  const getDifficulties = useCallback((): Difficulty[] => {
    return ["easy", "medium", "hard", "expert"];
  }, []);

  const getStatuses = useCallback((): ProblemStatus[] => {
    return ["unsolved", "attempted", "solved", "mastered"];
  }, []);

  useEffect(() => {
    loadProblems();
  }, [loadProblems]);

  return {
    problems,
    filteredProblems,
    isLoading,
    error,
    loadProblems,
    getProblemBySlug,
    getProblemById,
    getTopics,
    getTags,
    getDifficulties,
    getStatuses,
  };
}

export function useSubmission() {
  const {
    currentSubmission,
    testResults,
    isSubmitting,
    submissions,
    setCurrentSubmission,
    setTestResults,
    setSubmitting,
    addSubmission,
    setSubmissions,
  } = usePracticeStore();

  const runCode = useCallback(
    async (code: string, language: string, problemId: string, customInput?: string): Promise<TestResult[]> => {
      setSubmitting(true);
      try {
        // In production, call execution API
        // const response = await apiClient.post<TestResult[]>("/execute", { code, language, problemId, customInput });
        // return response.data;
        
        // Mock test results for now
        const mockResults: TestResult[] = [
          {
            testCaseId: "1",
            name: "Example 1",
            status: "passed",
            input: "[2,7,11,15], 9",
            expectedOutput: "[0,1]",
            actualOutput: "[0,1]",
            runtimeMs: 12,
            memoryKb: 14200,
          },
          {
            testCaseId: "2",
            name: "Example 2",
            status: "passed",
            input: "[3,2,4], 6",
            expectedOutput: "[1,2]",
            actualOutput: "[1,2]",
            runtimeMs: 10,
            memoryKb: 14100,
          },
          {
            testCaseId: "3",
            name: "Edge Case: Duplicates",
            status: "passed",
            input: "[3,3], 6",
            expectedOutput: "[0,1]",
            actualOutput: "[0,1]",
            runtimeMs: 9,
            memoryKb: 14000,
          },
        ];
        setTestResults(mockResults);
        return mockResults;
      } catch (err) {
        const errorResults: TestResult[] = [
          {
            testCaseId: "error",
            name: "Execution Error",
            status: "error",
            input: "",
            expectedOutput: "",
            actualOutput: "",
            runtimeMs: 0,
            memoryKb: 0,
            errorMessage: err instanceof Error ? err.message : "Unknown error",
          },
        ];
        setTestResults(errorResults);
        return errorResults;
      } finally {
        setSubmitting(false);
      }
    },
    [setTestResults, setSubmitting]
  );

  const submitCode = useCallback(
    async (code: string, language: string, problemId: string): Promise<Submission> => {
      setSubmitting(true);
      try {
        // In production, call submission API
        // const response = await apiClient.post<Submission>("/submissions", { code, language, problemId });
        // const submission = response.data;
        
        // Mock submission
        const submission: Submission = {
          id: `sub_${Date.now()}`,
          problemId,
          userId: "current-user",
          code,
          language,
          status: "accepted",
          score: 100,
          testResults: [],
          runtimeMs: 45,
          memoryKb: 15200,
          submittedAt: new Date().toISOString(),
        };
        
        setCurrentSubmission(submission);
        addSubmission({
          id: submission.id,
          problemId: submission.problemId,
          problemTitle: "", // Would fetch from problem
          status: submission.status,
          language: submission.language,
          score: submission.score,
          runtimeMs: submission.runtimeMs,
          memoryKb: submission.memoryKb,
          submittedAt: submission.submittedAt,
          codePreview: code.slice(0, 100),
        });
        
        return submission;
      } catch (err) {
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [setCurrentSubmission, addSubmission, setSubmitting]
  );

  const loadHistory = useCallback(async (problemId?: string) => {
    try {
      // const response = await apiClient.get<SubmissionHistoryItem[]>("/submissions", { params: { problemId } });
      // setSubmissions(response.data);
    } catch (err) {
      console.error("Failed to load submission history:", err);
    }
  }, [setSubmissions]);

  return {
    currentSubmission,
    testResults,
    isSubmitting,
    submissions,
    runCode,
    submitCode,
    loadHistory,
  };
}
