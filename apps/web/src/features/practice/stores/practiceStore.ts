import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";
import {
  Problem,
  ProblemSpec,
  Submission,
  TestResult,
  SubmissionHistoryItem,
  PracticeFilters,
  Difficulty,
  ProblemStatus,
} from "./types";

interface PracticeState {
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

interface PracticeActions {
  setProblems: (problems: Problem[]) => void;
  setCurrentProblem: (problem: Problem | null) => void;
  setFilters: (filters: Partial<PracticeFilters>) => void;
  resetFilters: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addSubmission: (submission: SubmissionHistoryItem) => void;
  setSubmissions: (submissions: SubmissionHistoryItem[]) => void;
  setCurrentSubmission: (submission: Submission | null) => void;
  setTestResults: (results: TestResult[]) => void;
  setSubmitting: (submitting: boolean) => void;
  setShowEditorial: (show: boolean) => void;
  setActiveHintLevel: (level: number) => void;
  unlockHint: (level: number) => void;
  updateProblemStatus: (problemId: string, status: ProblemStatus) => void;
  applyFilters: () => void;
}

const DEFAULT_FILTERS: PracticeFilters = {
  search: "",
  difficulties: [],
  topics: [],
  statuses: [],
  tags: [],
  sortBy: "title",
  sortOrder: "asc",
};

export const usePracticeStore = create<PracticeState & PracticeActions>()(
  devtools(
    persist(
      (set, get) => ({
        problems: [],
        filteredProblems: [],
        currentProblem: null,
        filters: DEFAULT_FILTERS,
        isLoading: false,
        error: null,
        submissions: [],
        currentSubmission: null,
        testResults: [],
        isSubmitting: false,
        showEditorial: false,
        activeHintLevel: 0,

        setProblems: (problems) =>
          set({ problems, filteredProblems: problems }, false, "setProblems"),

        setCurrentProblem: (problem) =>
          set({ currentProblem: problem }, false, "setCurrentProblem"),

        setFilters: (filters) =>
          set(
            (state) => ({ filters: { ...state.filters, ...filters } }),
            false,
            "setFilters"
          ),

        resetFilters: () =>
          set({ filters: DEFAULT_FILTERS }, false, "resetFilters"),

        setLoading: (isLoading) =>
          set({ isLoading }, false, "setLoading"),

        setError: (error) =>
          set({ error }, false, "setError"),

        addSubmission: (submission) =>
          set(
            (state) => ({
              submissions: [submission, ...state.submissions].slice(0, 100),
            }),
            false,
            "addSubmission"
          ),

        setSubmissions: (submissions) =>
          set({ submissions }, false, "setSubmissions"),

        setCurrentSubmission: (submission) =>
          set({ currentSubmission: submission }, false, "setCurrentSubmission"),

        setTestResults: (testResults) =>
          set({ testResults }, false, "setTestResults"),

        setSubmitting: (isSubmitting) =>
          set({ isSubmitting }, false, "setSubmitting"),

        setShowEditorial: (showEditorial) =>
          set({ showEditorial }, false, "setShowEditorial"),

        setActiveHintLevel: (activeHintLevel) =>
          set({ activeHintLevel }, false, "setActiveHintLevel"),

        unlockHint: (level) =>
          set(
            (state) => ({
              activeHintLevel: Math.max(state.activeHintLevel, level),
            }),
            false,
            "unlockHint"
          ),

        updateProblemStatus: (problemId, status) =>
          set(
            (state) => ({
              problems: state.problems.map((p) =>
                p.id === problemId ? { ...p, status } : p
              ),
            }),
            false,
            "updateProblemStatus"
          ),

        applyFilters: () =>
          set(
            (state) => {
              let filtered = [...state.problems];

              if (state.filters.search) {
                const search = state.filters.search.toLowerCase();
                filtered = filtered.filter(
                  (p) =>
                    p.title.toLowerCase().includes(search) ||
                    p.slug.toLowerCase().includes(search) ||
                    p.topics.some((t) => t.toLowerCase().includes(search)) ||
                    p.tags.some((t) => t.toLowerCase().includes(search))
                );
              }

              if (state.filters.difficulties.length > 0) {
                filtered = filtered.filter((p) =>
                  state.filters.difficulties.includes(p.difficulty)
                );
              }

              if (state.filters.topics.length > 0) {
                filtered = filtered.filter((p) =>
                  p.topics.some((t) => state.filters.topics.includes(t))
                );
              }

              if (state.filters.statuses.length > 0) {
                filtered = filtered.filter((p) =>
                  state.filters.statuses.includes(p.status)
                );
              }

              if (state.filters.tags.length > 0) {
                filtered = filtered.filter((p) =>
                  p.tags.some((t) => state.filters.tags.includes(t))
                );
              }

              filtered.sort((a, b) => {
                let aVal: any, bVal: any;
                switch (state.filters.sortBy) {
                  case "title":
                    aVal = a.title.toLowerCase();
                    bVal = b.title.toLowerCase();
                    break;
                  case "difficulty":
                    aVal = ["easy", "medium", "hard", "expert"].indexOf(a.difficulty);
                    bVal = ["easy", "medium", "hard", "expert"].indexOf(b.difficulty);
                    break;
                  case "acceptance":
                    aVal = a.stats.acceptanceRate;
                    bVal = b.stats.acceptanceRate;
                    break;
                  case "submissions":
                    aVal = a.stats.totalSubmissions;
                    bVal = b.stats.totalSubmissions;
                    break;
                  case "recent":
                    aVal = new Date(a.updatedAt).getTime();
                    bVal = new Date(b.updatedAt).getTime();
                    break;
                  default:
                    aVal = a.title.toLowerCase();
                    bVal = b.title.toLowerCase();
                }
                if (aVal < bVal) return state.filters.sortOrder === "asc" ? -1 : 1;
                if (aVal > bVal) return state.filters.sortOrder === "asc" ? 1 : -1;
                return 0;
              });

              return { filteredProblems: filtered };
            },
            false,
            "applyFilters"
          ),
      }),
      {
        name: "practice-store",
        partialize: (state) => ({
          filters: state.filters,
          submissions: state.submissions,
        }),
      }
    ),
    { name: "PracticeStore" }
  )
);

export const usePracticeProblems = () => usePracticeStore((state) => state.problems);
export const useFilteredProblems = () => usePracticeStore((state) => state.filteredProblems);
export const useCurrentProblem = () => usePracticeStore((state) => state.currentProblem);
export const usePracticeFilters = () => usePracticeStore((state) => state.filters);
export const usePracticeLoading = () => usePracticeStore((state) => state.isLoading);
export const usePracticeError = () => usePracticeStore((state) => state.error);
export const usePracticeSubmissions = () => usePracticeStore((state) => state.submissions);
export const useCurrentSubmission = () => usePracticeStore((state) => state.currentSubmission);
export const useTestResults = () => usePracticeStore((state) => state.testResults);
export const useIsSubmitting = () => usePracticeStore((state) => state.isSubmitting);
export const useShowEditorial = () => usePracticeStore((state) => state.showEditorial);
export const useActiveHintLevel = () => usePracticeStore((state) => state.activeHintLevel);

export const usePracticeActions = () =>
  usePracticeStore((state) => ({
    setProblems: state.setProblems,
    setCurrentProblem: state.setCurrentProblem,
    setFilters: state.setFilters,
    resetFilters: state.resetFilters,
    setLoading: state.setLoading,
    setError: state.setError,
    addSubmission: state.addSubmission,
    setSubmissions: state.setSubmissions,
    setCurrentSubmission: state.setCurrentSubmission,
    setTestResults: state.setTestResults,
    setSubmitting: state.setSubmitting,
    setShowEditorial: state.setShowEditorial,
    setActiveHintLevel: state.setActiveHintLevel,
    unlockHint: state.unlockHint,
    updateProblemStatus: state.updateProblemStatus,
    applyFilters: state.applyFilters,
  }));