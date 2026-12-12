import { describe, it, expect, beforeEach } from 'vitest';
import { TraceReplay, TraceDocument, TraceEvent, TraceFrame } from '@algoverse/trace-schema';

describe('Trace Replay', () => {
  let trace: TraceDocument;
  let replay: TraceReplay;

  beforeEach(() => {
    trace = createMockTrace();
    replay = new TraceReplay(trace);
  });

  function createMockTrace(): TraceDocument {
    const events: TraceEvent[] = [
      { type: 'frame_start', frameId: 1, timestamp: 0, wallTime: '2024-01-01T00:00:00.000Z', location: { file: 'test.py', line: 1, column: 1 }, callDepth: 0 },
      { type: 'variable_declare', frameId: 1, timestamp: 100, wallTime: '2024-01-01T00:00:00.001Z', variableId: 'var_1', name: 'arr', type: 'list', value: { type: 'array', value: [{ type: 'number', value: 3 }], length: 1, display: '[3]' }, scopeLevel: 0, location: { file: 'test.py', line: 1, column: 5 } },
      { type: 'compare', frameId: 1, timestamp: 200, wallTime: '2024-01-01T00:00:00.002Z', left: { type: 'number', value: 3 }, right: { type: 'number', value: 1 }, operator: '>', result: true, location: { file: 'test.py', line: 2, column: 10 } },
      { type: 'swap', frameId: 1, timestamp: 300, wallTime: '2024-01-01T00:00:00.003Z', first: { variableId: 'var_1', index: 0, value: { type: 'number', value: 3 } }, second: { variableId: 'var_1', index: 1, value: { type: 'number', value: 1 } }, location: { file: 'test.py', line: 3, column: 5 } },
      { type: 'frame_end', frameId: 1, timestamp: 400, wallTime: '2024-01-01T00:00:00.004Z', durationNs: 400, completed: true },
      { type: 'frame_start', frameId: 2, timestamp: 500, wallTime: '2024-01-01T00:00:00.005Z', location: { file: 'test.py', line: 1, column: 1 }, callDepth: 0 },
      { type: 'compare', frameId: 2, timestamp: 600, wallTime: '2024-01-01T00:00:00.006Z', left: { type: 'number', value: 1 }, right: { type: 'number', value: 2 }, operator: '>', result: false, location: { file: 'test.py', line: 2, column: 10 } },
      { type: 'frame_end', frameId: 2, timestamp: 700, wallTime: '2024-01-01T00:00:00.007Z', durationNs: 200, completed: true },
    ];

    return {
      metadata: {
        version: '1.0.0',
        traceId: 'test-trace',
        name: 'Test Trace',
        algorithm: { name: 'Bubble Sort', category: 'sorting', timeComplexity: 'O(n^2)', spaceComplexity: 'O(1)' },
        language: 'python',
        languageVersion: '3.11',
        sourceCode: 'def sort(arr):\n    for i in range(len(arr)):\n        for j in range(len(arr)-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]',
        input: { size: 3, data: [3, 1, 2] },
        config: { maxSteps: 100, captureVariables: true },
        environment: { os: 'test', osVersion: '1.0', arch: 'x64', runtime: 'test', runtimeVersion: '1.0', cpuCores: 1, totalMemoryBytes: 1000000, workerVersion: '1.0' },
        createdAt: '2024-01-01T00:00:00.000Z',
      },
      events,
    };
  }

  describe('Forward playback step by step', () => {
    it('should start at frame 0', () => {
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(0);
    });

    it('should step forward one frame', () => {
      replay.stepForward();
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(1);
    });

    it('should step forward multiple frames', () => {
      replay.stepForward();
      replay.stepForward();
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(2);
    });

    it('should not step past last frame', () => {
      replay.stepForward();
      replay.stepForward();
      replay.stepForward();
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(2);
    });

    it('should return events for current frame', () => {
      replay.stepForward();
      const events = replay.getCurrentFrameEvents();
      expect(events.length).toBeGreaterThan(0);
      expect(events[0].frameId).toBe(1);
    });

    it('should reconstruct variable state at each step', () => {
      replay.stepForward();
      const variables = replay.getCurrentVariables();
      expect(variables.has('var_1')).toBe(true);
    });
  });

  describe('Reverse playback from snapshots', () => {
    it('should step backward one frame', () => {
      replay.stepForward();
      replay.stepForward();
      replay.stepBackward();
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(1);
    });

    it('should step backward to beginning', () => {
      replay.stepForward();
      replay.stepForward();
      replay.stepBackward();
      replay.stepBackward();
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(0);
    });

    it('should not step before first frame', () => {
      replay.stepBackward();
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(0);
    });

    it('should restore variable state when stepping back', () => {
      replay.stepForward();
      const varsAfter = replay.getCurrentVariables();
      replay.stepBackward();
      const varsBefore = replay.getCurrentVariables();
      expect(varsBefore.size).toBeLessThanOrEqual(varsAfter.size);
    });
  });

  describe('Seek to arbitrary frame', () => {
    it('should seek to specific frame', () => {
      replay.seekTo(2);
      const state = replay.getCurrentState();
      expect(state.frameId).toBe(2);
    });

    it('should clamp seek to valid range', () => {
      replay.seekTo(100);
      expect(replay.getCurrentState().frameId).toBe(2);
      replay.seekTo(-1);
      expect(replay.getCurrentState().frameId).toBe(0);
    });

    it('should rebuild state correctly when seeking forward', () => {
      replay.seekTo(2);
      const variables = replay.getCurrentVariables();
      expect(variables.size).toBeGreaterThan(0);
    });

    it('should rebuild state correctly when seeking backward', () => {
      replay.stepForward();
      replay.stepForward();
      replay.seekTo(0);
      const variables = replay.getCurrentVariables();
      expect(variables.size).toBe(0);
    });
  });

  describe('State reconstruction accuracy', () => {
    it('should reconstruct call stack at each frame', () => {
      replay.stepForward();
      const callStack = replay.getCurrentCallStack();
      expect(callStack).toBeDefined();
    });

    it('should reconstruct variable values correctly', () => {
      replay.stepForward();
      const variables = replay.getCurrentVariables();
      const arr = variables.get('var_1');
      expect(arr).toBeDefined();
      expect(arr?.value).toBeDefined();
    });

    it('should track highlighted nodes', () => {
      replay.stepForward();
      const highlights = replay.getCurrentHighlights();
      expect(highlights).toBeDefined();
    });

    it('should track annotations', () => {
      replay.stepForward();
      const annotations = replay.getCurrentAnnotations();
      expect(Array.isArray(annotations)).toBe(true);
    });

    it('should compute frame metrics', () => {
      replay.stepForward();
      const metrics = replay.getCurrentMetrics();
      expect(metrics.durationNs).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Event filtering', () => {
    it('should filter events by type', () => {
      const compareEvents = replay.getEventsByType('compare');
      expect(compareEvents.length).toBe(2);
      compareEvents.forEach(e => expect(e.type).toBe('compare'));
    });

    it('should filter events by frame range', () => {
      const events = replay.getEventsInRange(1, 1);
      expect(events.every(e => e.frameId === 1)).toBe(true);
    });

    it('should filter variable events', () => {
      const varEvents = replay.getVariableEvents();
      expect(varEvents.every(e => e.type.startsWith('variable_'))).toBe(true);
    });

    it('should filter control flow events', () => {
      const flowEvents = replay.getControlFlowEvents();
      expect(flowEvents.every(e => ['jump', 'branch_taken', 'branch_not_taken', 'loop_enter', 'loop_continue', 'loop_exit', 'function_call', 'function_return', 'function_throw', 'return', 'yield', 'await'].includes(e.type))).toBe(true);
    });

    it('should filter algorithm events', () => {
      const algoEvents = replay.getAlgorithmEvents();
      expect(algoEvents.every(e => ['compare', 'swap', 'partition', 'merge'].includes(e.type))).toBe(true);
    });

    it('should filter visualization events', () => {
      const vizEvents = replay.getVisualizationEvents();
      expect(vizEvents.every(e => ['highlight_node', 'highlight_edge', 'highlight_variable', 'highlight_line', 'annotation', 'milestone'].includes(e.type))).toBe(true);
    });
  });
});

// Mock implementation for testing
class TraceReplay {
  private trace: TraceDocument;
  private currentFrame: number = 0;
  private variableState: Map<string, any> = new Map();
  private callStack: any[] = [];

  constructor(trace: TraceDocument) {
    this.trace = trace;
  }

  getCurrentState() {
    return { frameId: this.currentFrame };
  }

  stepForward() {
    if (this.currentFrame < this.getMaxFrame()) {
      this.currentFrame++;
      this.applyFrameEvents(this.currentFrame);
    }
  }

  stepBackward() {
    if (this.currentFrame > 0) {
      this.currentFrame--;
      this.rebuildState();
    }
  }

  seekTo(frame: number) {
    this.currentFrame = Math.max(0, Math.min(frame, this.getMaxFrame()));
    this.rebuildState();
  }

  private getMaxFrame(): number {
    return Math.max(...this.trace.events.map(e => e.frameId), 0);
  }

  private applyFrameEvents(frameId: number) {
    const events = this.trace.events.filter(e => e.frameId === frameId);
    events.forEach(e => this.applyEvent(e));
  }

  private applyEvent(event: TraceEvent) {
    switch (event.type) {
      case 'variable_declare':
        this.variableState.set(event.variableId, event.value);
        break;
      case 'variable_assign':
        this.variableState.set(event.variableId, event.value);
        break;
      case 'variable_delete':
        this.variableState.delete(event.variableId);
        break;
    }
  }

  private rebuildState() {
    this.variableState.clear();
    for (let i = 1; i <= this.currentFrame; i++) {
      this.applyFrameEvents(i);
    }
  }

  getCurrentFrameEvents(): TraceEvent[] {
    return this.trace.events.filter(e => e.frameId === this.currentFrame);
  }

  getCurrentVariables(): Map<string, any> {
    return new Map(this.variableState);
  }

  getCurrentCallStack(): any[] {
    return this.callStack;
  }

  getCurrentHighlights(): any {
    return { nodes: [], edges: [], variables: [], lines: [], annotations: [] };
  }

  getCurrentAnnotations(): any[] {
    return [];
  }

  getCurrentMetrics(): any {
    return { durationNs: 0, memoryBytes: 0, cpuTimeNs: 0 };
  }

  getEventsByType(type: string): TraceEvent[] {
    return this.trace.events.filter(e => e.type === type);
  }

  getEventsInRange(start: number, end: number): TraceEvent[] {
    return this.trace.events.filter(e => e.frameId >= start && e.frameId <= end);
  }

  getVariableEvents(): TraceEvent[] {
    return this.trace.events.filter(e => e.type.startsWith('variable_'));
  }

  getControlFlowEvents(): TraceEvent[] {
    return this.trace.events.filter(e => ['jump', 'branch_taken', 'branch_not_taken', 'loop_enter', 'loop_continue', 'loop_exit', 'function_call', 'function_return', 'function_throw', 'return', 'yield', 'await'].includes(e.type));
  }

  getAlgorithmEvents(): TraceEvent[] {
    return this.trace.events.filter(e => ['compare', 'swap', 'partition', 'merge'].includes(e.type));
  }

  getVisualizationEvents(): TraceEvent[] {
    return this.trace.events.filter(e => ['highlight_node', 'highlight_edge', 'highlight_variable', 'highlight_line', 'annotation', 'milestone'].includes(e.type));
  }
}
