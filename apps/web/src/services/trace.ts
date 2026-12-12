import * as traceSchema from "@algoverse/trace-schema";

export function parseTrace(json: string): traceSchema.TraceDocument {
  const data = JSON.parse(json);
  return validateTrace(data);
}

export function validateTrace(data: any): traceSchema.TraceDocument {
  if (!data.metadata || !data.events) {
    throw new Error("Invalid trace format: missing metadata or events");
  }

  if (data.metadata.version !== "1.0.0") {
    console.warn(`Trace version mismatch: expected 1.0.0, got ${data.metadata.version}`);
  }

  return data as traceSchema.TraceDocument;
}

export function parseTraceFile(file: File): Promise<traceSchema.TraceDocument> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const trace = parseTrace(e.target?.result as string);
        resolve(trace);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

export function serializeTrace(trace: traceSchema.TraceDocument): string {
  return JSON.stringify(trace, null, 2);
}

export function downloadTrace(trace: traceSchema.TraceDocument, filename: string): void {
  const json = serializeTrace(trace);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".trace.json") ? filename : `${filename}.trace.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function getTraceMetadata(trace: traceSchema.TraceDocument): traceSchema.TraceMetadata {
  return trace.metadata;
}

export function getTraceFrames(trace: traceSchema.TraceDocument): traceSchema.TraceFrame[] {
  return trace.frames || [];
}

export function getTraceEvents(trace: traceSchema.TraceDocument): traceSchema.TraceEvent[] {
  return trace.events || [];
}

export function filterEventsByType(trace: traceSchema.TraceDocument, types: traceSchema.TraceEventType[]): traceSchema.TraceEvent[] {
  return trace.events.filter((e) => types.includes(e.type));
}

export function getFramesInTimeRange(trace: traceSchema.TraceDocument, startTime: number, endTime: number): traceSchema.TraceFrame[] {
  return (trace.frames || []).filter((f) => f.relativeTime >= startTime && f.relativeTime <= endTime);
}

export function getVariablesAtFrame(trace: traceSchema.TraceDocument, frameIndex: number): Map<string, traceSchema.VariableValue> {
  const frame = trace.frames?.[frameIndex];
  return frame?.variables || new Map();
}

export function getCallStackAtFrame(trace: traceSchema.TraceDocument, frameIndex: number): traceSchema.CallFrame[] {
  const frame = trace.frames?.[frameIndex];
  return frame?.callStack || [];
}

export function getHighlightsAtFrame(trace: traceSchema.TraceDocument, frameIndex: number): traceSchema.VisualizationHints {
  const frame = trace.frames?.[frameIndex];
  return frame?.highlights || { nodes: [], edges: [], variables: [], lines: [], annotations: [] };
}

export function findFrameByLine(trace: traceSchema.TraceDocument, filePath: string, line: number): traceSchema.TraceFrame | null {
  return (trace.frames || []).find((f) => f.location.file === filePath && f.location.line === line) || null;
}

export function findFramesByFunction(trace: traceSchema.TraceDocument, functionName: string): traceSchema.TraceFrame[] {
  return (trace.frames || []).filter((f) => f.location.function === functionName);
}

export function calculateTraceStats(trace: traceSchema.TraceDocument): {
  totalFrames: number;
  totalDuration: number;
  maxCallDepth: number;
  uniqueFunctions: number;
  uniqueFiles: number;
} {
  const frames = trace.frames || [];
  const functions = new Set(frames.map((f) => f.location.function).filter(Boolean));
  const files = new Set(frames.map((f) => f.location.file).filter(Boolean));
  const maxDepth = Math.max(...frames.map((f) => f.callStack?.length || 0), 0);

  return {
    totalFrames: frames.length,
    totalDuration: frames.reduce((sum, f) => sum + f.metrics.durationNs, 0),
    maxCallDepth: maxDepth,
    uniqueFunctions: functions.size,
    uniqueFiles: files.size,
  };
}

export function createTraceFrame(frameId: number, data: Partial<traceSchema.TraceFrame>): traceSchema.TraceFrame {
  return {
    frameId,
    timestamp: new Date().toISOString(),
    relativeTime: 0,
    location: { file: "", line: 0, column: 0 },
    callStack: [],
    variables: new Map(),
    events: [],
    highlights: { nodes: [], edges: [], variables: [], lines: [], annotations: [] },
    metrics: { durationNs: 0, memoryBytes: 0, cpuTimeNs: 0 },
    ...data,
  };
}

export function mergeTraces(traces: traceSchema.TraceDocument[]): traceSchema.TraceDocument {
  if (traces.length === 0) throw new Error("No traces to merge");
  if (traces.length === 1) return traces[0];

  const merged: traceSchema.TraceDocument = {
    metadata: {
      ...traces[0].metadata,
      traceId: crypto.randomUUID() as traceSchema.TraceId,
      name: `Merged: ${traces.map((t) => t.metadata.name).join(", ")}`,
      frameCount: 0,
      totalDurationNs: 0,
    },
    events: [],
    frames: [],
  };

  let frameOffset = 0;
  let timeOffset = 0;

  traces.forEach((trace, traceIndex) => {
    trace.events.forEach((event) => {
      merged.events.push({
        ...event,
        frameId: (event.frameId as number) + frameOffset,
        timestamp: (event.timestamp as number) + timeOffset,
      } as traceSchema.TraceEvent);
    });

    trace.frames?.forEach((frame) => {
      merged.frames?.push({
        ...frame,
        frameId: frame.frameId + frameOffset,
        relativeTime: frame.relativeTime + timeOffset,
        events: frame.events.map((e) => ({
          ...e,
          frameId: (e.frameId as number) + frameOffset,
          timestamp: (e.timestamp as number) + timeOffset,
        })) as traceSchema.TraceEvent[],
      });
    });

    frameOffset += trace.frames?.length || 0;
    timeOffset += trace.metadata.totalDurationNs || 0;
  });

  merged.metadata.frameCount = merged.frames?.length || 0;
  merged.metadata.totalDurationNs = timeOffset;

  return merged;
}