import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import * as traceSchema from "@algoverse/trace-schema";

interface TraceFrame {
  frameId: number;
  timestamp: string;
  relativeTime: number;
  location: traceSchema.SourceLocation;
  highlights: traceSchema.VisualizationHints;
  metrics: traceSchema.FrameMetrics;
}

interface ExecutionState {
  currentRun: {
    traceId: string | null;
    status: traceSchema.ExecutionStatus;
    startTime: Date | null;
    endTime: Date | null;
    output: string;
    error: string | null;
  };
  trace: traceSchema.TraceDocument | null;
  frames: TraceFrame[];
  currentFrameIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  breakpoints: Map<string, Map<number, boolean>>;
  watchExpressions: Array<{
    id: string;
    expression: string;
    value: traceSchema.VariableValue | null;
    error?: string;
  }>;
  callStack: traceSchema.CallFrame[];
  variables: Map<string, traceSchema.VariableValue>;
}

interface ExecutionActions {
  setCurrentRun: (run: Partial<ExecutionState["currentRun"]>) => void;
  setTrace: (trace: traceSchema.TraceDocument) => void;
  addFrame: (frame: TraceFrame) => void;
  setCurrentFrameIndex: (index: number) => void;
  setPlaybackState: (state: { isPlaying?: boolean; playbackSpeed?: number }) => void;
  toggleBreakpoint: (filePath: string, line: number) => void;
  clearBreakpoints: (filePath?: string) => void;
  addWatchExpression: (expression: string) => void;
  updateWatchExpression: (id: string, updates: { expression?: string; value?: traceSchema.VariableValue | null; error?: string }) => void;
  removeWatchExpression: (id: string) => void;
  setCallStack: (callStack: traceSchema.CallFrame[]) => void;
  setVariables: (variables: Map<string, traceSchema.VariableValue>) => void;
  reset: () => void;
}

const initialRun = {
  traceId: null,
  status: "pending" as traceSchema.ExecutionStatus,
  startTime: null,
  endTime: null,
  output: "",
  error: null,
};

export const useExecutionStore = create<ExecutionState & ExecutionActions>()(
  persist(
    immer((set) => ({
      currentRun: initialRun,
      trace: null,
      frames: [],
      currentFrameIndex: 0,
      isPlaying: false,
      playbackSpeed: 1,
      breakpoints: new Map(),
      watchExpressions: [],
      callStack: [],
      variables: new Map(),

      setCurrentRun: (run) => {
        set((state) => {
          Object.assign(state.currentRun, run);
        });
      },

      setTrace: (trace) => {
        set((state) => {
          state.trace = trace;
          state.frames = trace.frames || [];
          state.currentFrameIndex = 0;
          state.isPlaying = false;
          if (trace.metadata) {
            state.currentRun.traceId = trace.metadata.traceId;
            state.currentRun.status = "completed";
            state.currentRun.endTime = new Date();
          }
        });
      },

      addFrame: (frame) => {
        set((state) => {
          const existingIndex = state.frames.findIndex((f) => f.frameId === frame.frameId);
          if (existingIndex >= 0) {
            state.frames[existingIndex] = frame;
          } else {
            state.frames.push(frame);
            state.frames.sort((a, b) => a.frameId - b.frameId);
          }
        });
      },

      setCurrentFrameIndex: (index) => {
        set((state) => {
          state.currentFrameIndex = Math.max(0, Math.min(index, state.frames.length - 1));
        });
      },

      setPlaybackState: (playbackState) => {
        set((state) => {
          if (playbackState.isPlaying !== undefined) {
            state.isPlaying = playbackState.isPlaying;
          }
          if (playbackState.playbackSpeed !== undefined) {
            state.playbackSpeed = Math.max(0.1, Math.min(10, playbackState.playbackSpeed));
          }
        });
      },

      toggleBreakpoint: (filePath, line) => {
        set((state) => {
          if (!state.breakpoints.has(filePath)) {
            state.breakpoints.set(filePath, new Map());
          }
          const fileBreakpoints = state.breakpoints.get(filePath)!;
          fileBreakpoints.set(line, !fileBreakpoints.get(line));
        });
      },

      clearBreakpoints: (filePath) => {
        set((state) => {
          if (filePath) {
            state.breakpoints.delete(filePath);
          } else {
            state.breakpoints.clear();
          }
        });
      },

      addWatchExpression: (expression) => {
        set((state) => {
          state.watchExpressions.push({
            id: crypto.randomUUID(),
            expression,
            value: null,
          });
        });
      },

      updateWatchExpression: (id, updates) => {
        set((state) => {
          const index = state.watchExpressions.findIndex((w) => w.id === id);
          if (index >= 0) {
            Object.assign(state.watchExpressions[index], updates);
          }
        });
      },

      removeWatchExpression: (id) => {
        set((state) => {
          state.watchExpressions = state.watchExpressions.filter((w) => w.id !== id);
        });
      },

      setCallStack: (callStack) => {
        set((state) => {
          state.callStack = callStack;
        });
      },

      setVariables: (variables) => {
        set((state) => {
          state.variables = variables;
        });
      },

      reset: () => {
        set((state) => {
          state.currentRun = initialRun;
          state.trace = null;
          state.frames = [];
          state.currentFrameIndex = 0;
          state.isPlaying = false;
          state.playbackSpeed = 1;
          state.watchExpressions = [];
          state.callStack = [];
          state.variables.clear();
        });
      },
    })),
    {
      name: "execution-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        breakpoints: Object.fromEntries(state.breakpoints),
        watchExpressions: state.watchExpressions,
        playbackSpeed: state.playbackSpeed,
      }),
    }
  )
);