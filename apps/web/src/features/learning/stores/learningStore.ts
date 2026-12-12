import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";
import {
  LearningMode,
  PredictionQuestion,
  PredictionAttempt,
  BugDetectiveChallenge,
  BugDetectiveAttempt,
  AlgorithmRaceComparison,
  AlgorithmRaceResult,
  MemoryLabExperiment,
  MemoryLabSnapshot,
  LearningProgress,
  LearningSession,
  MasteryTopic,
  LearningState,
} from "./types";

const SAMPLE_PREDICTIONS: PredictionQuestion[] = [
  {
    id: "pred-1",
    type: "next-line",
    question: "What line will execute next?",
    context: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
    options: ["left = mid + 1", "right = mid - 1", "return mid", "return -1"],
    correctAnswer: 0,
    explanation: "Since arr[mid] < target, we need to search the right half by moving left to mid + 1",
    difficulty: "easy",
    topic: "binary-search",
    timestamp: new Date(),
  },
  {
    id: "pred-2",
    type: "variable-value",
    question: "What will be the value of 'mid' after this iteration?",
    context: `left = 0, right = 9, target = 7
arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
mid = (left + right) // 2`,
    options: ["4", "5", "3", "6"],
    correctAnswer: 0,
    explanation: "(0 + 9) // 2 = 4 (integer division)",
    difficulty: "easy",
    topic: "binary-search",
    timestamp: new Date(),
  },
  {
    id: "pred-3",
    type: "branch-outcome",
    question: "Which branch will be taken?",
    context: `if arr[mid] == target:
    return mid
elif arr[mid] < target:
    left = mid + 1
else:
    right = mid - 1
Given: arr[mid] = 5, target = 7`,
    options: ["First branch (==)", "Second branch (<)", "Third branch (>)", "None"],
    correctAnswer: 1,
    explanation: "5 < 7 is true, so the second branch executes",
    difficulty: "easy",
    topic: "binary-search",
    timestamp: new Date(),
  },
  {
    id: "pred-4",
    type: "loop-iterations",
    question: "How many iterations will the loop run?",
    context: `while left <= right:
    mid = (left + right) // 2
    # ... binary search logic
Array size: 1000, target exists`,
    options: ["~10", "~500", "~1000", "~1"],
    correctAnswer: 0,
    explanation: "Binary search on 1000 elements takes at most log2(1000) ˜ 10 iterations",
    difficulty: "medium",
    topic: "binary-search",
    timestamp: new Date(),
  },
  {
    id: "pred-5",
    type: "final-output",
    question: "What will the function return?",
    context: `def find_max(arr):
    max_val = arr[0]
    for num in arr[1:]:
        if num > max_val:
            max_val = num
    return max_val
arr = [3, 1, 4, 1, 5, 9, 2, 6]`,
    options: ["9", "6", "3", "5"],
    correctAnswer: 0,
    explanation: "The function finds the maximum value in the array, which is 9",
    difficulty: "easy",
    topic: "linear-search",
    timestamp: new Date(),
  },
  {
    id: "pred-6",
    type: "complexity",
    question: "What is the time complexity?",
    context: `for i in range(n):
    for j in range(i + 1, n):
        if arr[i] + arr[j] == target:
            return True
return False`,
    options: ["O(n)", "O(n log n)", "O(n²)", "O(1)"],
    correctAnswer: 2,
    explanation: "Nested loops where inner loop runs n-i times gives O(n²) complexity",
    difficulty: "medium",
    topic: "complexity-analysis",
    timestamp: new Date(),
  },
];

const SAMPLE_BUG_CHALLENGES: BugDetectiveChallenge[] = [
  {
    id: "bug-1",
    title: "Off-by-One in Binary Search",
    description: "This binary search implementation has a subtle bug that causes incorrect results for certain inputs.",
    buggyCode: `def binary_search(arr, target):
    left, right = 0, len(arr)
    while left < right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid
        else:
            right = mid
    return -1`,
    language: "python",
    bugs: [
      { line: 2, type: "logic", severity: "high", description: "right should be len(arr) - 1, not len(arr)", fix: "right = len(arr) - 1" },
      { line: 6, type: "logic", severity: "high", description: "left = mid causes infinite loop when target > arr[mid]", fix: "left = mid + 1" },
      { line: 8, type: "logic", severity: "high", description: "right = mid should be right = mid - 1", fix: "right = mid - 1" },
    ],
    difficulty: "medium",
    topic: "binary-search",
    hints: [
      "Check the initial bounds - are they inclusive or exclusive?",
      "When moving left/right, do you skip the middle element?",
      "Trace through with a 2-element array where target is the second element",
    ],
    solution: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1
    while left <= right:
        mid = (left + right) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
    explanation: "The bugs were: 1) right bound off-by-one, 2) not skipping mid when moving bounds causing infinite loop, 3) incorrect bound updates",
  },
  {
    id: "bug-2",
    title: "Missing Base Case in Recursion",
    description: "This recursive function causes a stack overflow for certain inputs.",
    buggyCode: `def factorial(n):
    return n * factorial(n - 1)`,
    language: "python",
    bugs: [
      { line: 1, type: "logic", severity: "critical", description: "Missing base case for n <= 1", fix: "if n <= 1: return 1" },
    ],
    difficulty: "easy",
    topic: "recursion",
    hints: [
      "What happens when n reaches 0 or 1?",
      "Every recursive function needs a base case to stop",
    ],
    solution: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
    explanation: "The base case n <= 1 returns 1, stopping the recursion. Without it, the function calls itself infinitely.",
  },
  {
    id: "bug-3",
    title: "Incorrect Loop Condition",
    description: "This loop processes array elements but skips the last one.",
    buggyCode: `def sum_array(arr):
    total = 0
    for i in range(len(arr) - 1):
        total += arr[i]
    return total`,
    language: "python",
    bugs: [
      { line: 3, type: "logic", severity: "medium", description: "range(len(arr) - 1) excludes the last element", fix: "range(len(arr))" },
    ],
    difficulty: "easy",
    topic: "arrays",
    hints: [
      "What indices does range(len(arr) - 1) produce?",
      "Try with an array of 3 elements - which indices are accessed?",
    ],
    solution: `def sum_array(arr):
    total = 0
    for i in range(len(arr)):
        total += arr[i]
    return total`,
    explanation: "range(len(arr) - 1) produces indices 0 to len(arr)-2, missing the last element at index len(arr)-1.",
  },
];

const SAMPLE_RACES: AlgorithmRaceComparison[] = [
  {
    problemId: "sorting-comparison",
    entries: [
      {
        id: "bubble-sort",
        name: "Bubble Sort",
        code: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n - i - 1):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
    return arr`,
        language: "python",
        timeComplexity: "O(n²)",
        spaceComplexity: "O(1)",
        description: "Simple comparison-based sorting",
      },
      {
        id: "quick-sort",
        name: "Quick Sort",
        code: `def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quick_sort(left) + middle + quick_sort(right)`,
        language: "python",
        timeComplexity: "O(n log n) avg",
        spaceComplexity: "O(n)",
        description: "Divide and conquer sorting",
      },
      {
        id: "merge-sort",
        name: "Merge Sort",
        code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)

def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result`,
        language: "python",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        description: "Stable divide and conquer sorting",
      },
    ],
    results: [],
    winner: "",
    analysis: "",
  },
];

interface LearningStoreState extends LearningState {
  setMode: (mode: LearningMode | null) => void;
  setActivePrediction: (question: PredictionQuestion | null) => void;
  addPredictionAttempt: (attempt: PredictionAttempt) => void;
  setActiveBugChallenge: (challenge: BugDetectiveChallenge | null) => void;
  addBugAttempt: (attempt: BugDetectiveAttempt) => void;
  setActiveRace: (race: AlgorithmRaceComparison | null) => void;
  addRaceResult: (raceId: string, result: AlgorithmRaceResult) => void;
  finalizeRace: (raceId: string, winner: string, analysis: string) => void;
  setActiveMemoryExperiment: (experiment: MemoryLabExperiment | null) => void;
  addMemoryExperiment: (experiment: MemoryLabExperiment) => void;
  addMemorySnapshot: (experimentId: string, snapshot: MemoryLabSnapshot) => void;
  addProgress: (progress: LearningProgress) => void;
  updateMastery: (topic: string, correct: boolean) => void;
  addSession: (session: LearningSession) => void;
  endSession: (sessionId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  getPredictionsForTopic: (topic: string) => PredictionQuestion[];
  getBugChallengesForTopic: (topic: string) => BugDetectiveChallenge[];
  getMasteryForTopic: (topic: string) => MasteryTopic | undefined;
}

export const useLearningStore = create<LearningStoreState>()(
  devtools(
    persist(
      (set, get) => ({
        currentMode: null,
        activePrediction: null,
        predictionHistory: [],
        activeBugChallenge: null,
        bugAttempts: [],
        activeRace: null,
        raceHistory: [],
        activeMemoryExperiment: null,
        memoryExperiments: [],
        progress: [],
        sessions: [],
        mastery: [],
        isLoading: false,
        error: null,

        setMode: (mode) => set({ currentMode: mode }, false, "setMode"),

        setActivePrediction: (question) => set({ activePrediction: question }, false, "setActivePrediction"),

        addPredictionAttempt: (attempt) =>
          set(
            (state) => ({
              predictionHistory: [attempt, ...state.predictionHistory].slice(0, 1000),
            }),
            false,
            "addPredictionAttempt"
          ),

        setActiveBugChallenge: (challenge) => set({ activeBugChallenge: challenge }, false, "setActiveBugChallenge"),

        addBugAttempt: (attempt) =>
          set(
            (state) => ({
              bugAttempts: [attempt, ...state.bugAttempts].slice(0, 1000),
            }),
            false,
            "addBugAttempt"
          ),

        setActiveRace: (race) => set({ activeRace: race }, false, "setActiveRace"),

        addRaceResult: (raceId, result) =>
          set(
            (state) => ({
              activeRace: state.activeRace
                ? { ...state.activeRace, results: [...state.activeRace.results, result] }
                : null,
            }),
            false,
            "addRaceResult"
          ),

        finalizeRace: (raceId, winner, analysis) =>
          set(
            (state) => {
              const race = state.activeRace;
              if (!race || race.problemId !== raceId) return state;

              const finalized = { ...race, winner, analysis };
              return {
                activeRace: null,
                raceHistory: [finalized, ...state.raceHistory].slice(0, 50),
              };
            },
            false,
            "finalizeRace"
          ),

        setActiveMemoryExperiment: (experiment) => set({ activeMemoryExperiment: experiment }, false, "setActiveMemoryExperiment"),

        addMemoryExperiment: (experiment) =>
          set(
            (state) => ({
              memoryExperiments: [experiment, ...state.memoryExperiments].slice(0, 50),
            }),
            false,
            "addMemoryExperiment"
          ),

        addMemorySnapshot: (experimentId, snapshot) =>
          set(
            (state) => ({
              memoryExperiments: state.memoryExperiments.map((exp) =>
                exp.id === experimentId ? { ...exp, snapshots: [...exp.snapshots, snapshot] } : exp
              ),
              activeMemoryExperiment: state.activeMemoryExperiment?.id === experimentId
                ? { ...state.activeMemoryExperiment, snapshots: [...state.activeMemoryExperiment.snapshots, snapshot] }
                : state.activeMemoryExperiment,
            }),
            false,
            "addMemorySnapshot"
          ),

        addProgress: (progress) =>
          set(
            (state) => {
              const existing = state.progress.find((p) => p.topic === progress.topic);
              if (existing) {
                return {
                  progress: state.progress.map((p) =>
                    p.topic === progress.topic ? { ...p, ...progress } : p
                  ),
                };
              }
              return { progress: [progress, ...state.progress] };
            },
            false,
            "addProgress"
          ),

        updateMastery: (topic, correct) =>
          set(
            (state) => {
              const existing = state.mastery.find((m) => m.topic === topic);
              const xpGain = correct ? 10 : 2;
              const newXp = (existing?.xp || 0) + xpGain;
              const newLevel = Math.floor(newXp / 100) + 1;
              const nextLevelXp = newLevel * 100;
              const totalAnswered = (existing?.questionsAnswered || 0) + 1;
              const correctCount = (existing?.correctRate || 0) * (existing?.questionsAnswered || 0) + (correct ? 1 : 0);
              const newCorrectRate = correctCount / totalAnswered;

              const updated: MasteryTopic = {
                topic,
                level: newLevel,
                xp: newXp,
                nextLevelXp,
                questionsAnswered: totalAnswered,
                correctRate: newCorrectRate,
                lastReviewed: new Date(),
              };

              if (existing) {
                return {
                  mastery: state.mastery.map((m) => (m.topic === topic ? updated : m)),
                };
              }
              return { mastery: [updated, ...state.mastery] };
            },
            false,
            "updateMastery"
          ),

        addSession: (session) =>
          set(
            (state) => ({
              sessions: [session, ...state.sessions].slice(0, 100),
            }),
            false,
            "addSession"
          ),

        endSession: (sessionId) =>
          set(
            (state) => ({
              sessions: state.sessions.map((s) =>
                s.id === sessionId ? { ...s, endTime: new Date() } : s
              ),
            }),
            false,
            "endSession"
          ),

        setLoading: (isLoading) => set({ isLoading }, false, "setLoading"),

        setError: (error) => set({ error }, false, "setError"),

        getPredictionsForTopic: (topic) => {
          return SAMPLE_PREDICTIONS.filter((p) => p.topic === topic);
        },

        getBugChallengesForTopic: (topic) => {
          return SAMPLE_BUG_CHALLENGES.filter((b) => b.topic === topic);
        },

        getMasteryForTopic: (topic) => {
          return get().mastery.find((m) => m.topic === topic);
        },
      }),
      {
        name: "learning-store",
        partialize: (state) => ({
          predictionHistory: state.predictionHistory.slice(-100),
          bugAttempts: state.bugAttempts.slice(-100),
          raceHistory: state.raceHistory.slice(-20),
          memoryExperiments: state.memoryExperiments.slice(-20),
          progress: state.progress,
          sessions: state.sessions.slice(-50),
          mastery: state.mastery,
        }),
      }
    ),
    { name: "LearningStore" }
  )
);

export const useLearningMode = () => useLearningStore((state) => state.currentMode);
export const useActivePrediction = () => useLearningStore((state) => state.activePrediction);
export const usePredictionHistory = () => useLearningStore((state) => state.predictionHistory);
export const useActiveBugChallenge = () => useLearningStore((state) => state.activeBugChallenge);
export const useBugAttempts = () => useLearningStore((state) => state.bugAttempts);
export const useActiveRace = () => useLearningStore((state) => state.activeRace);
export const useRaceHistory = () => useLearningStore((state) => state.raceHistory);
export const useActiveMemoryExperiment = () => useLearningStore((state) => state.activeMemoryExperiment);
export const useMemoryExperiments = () => useLearningStore((state) => state.memoryExperiments);
export const useLearningProgress = () => useLearningStore((state) => state.progress);
export const useLearningSessions = () => useLearningStore((state) => state.sessions);
export const useMastery = () => useLearningStore((state) => state.mastery);
export const useLearningLoading = () => useLearningStore((state) => state.isLoading);
export const useLearningError = () => useLearningStore((state) => state.error);

export const useLearningActions = () =>
  useLearningStore((state) => ({
    setMode: state.setMode,
    setActivePrediction: state.setActivePrediction,
    addPredictionAttempt: state.addPredictionAttempt,
    setActiveBugChallenge: state.setActiveBugChallenge,
    addBugAttempt: state.addBugAttempt,
    setActiveRace: state.setActiveRace,
    addRaceResult: state.addRaceResult,
    finalizeRace: state.finalizeRace,
    setActiveMemoryExperiment: state.setActiveMemoryExperiment,
    addMemoryExperiment: state.addMemoryExperiment,
    addMemorySnapshot: state.addMemorySnapshot,
    addProgress: state.addProgress,
    updateMastery: state.updateMastery,
    addSession: state.addSession,
    endSession: state.endSession,
    setLoading: state.setLoading,
    setError: state.setError,
    getPredictionsForTopic: state.getPredictionsForTopic,
    getBugChallengesForTopic: state.getBugChallengesForTopic,
    getMasteryForTopic: state.getMasteryForTopic,
  }));

