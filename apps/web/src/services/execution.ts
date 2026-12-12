import { apiClient } from "./api";
import { useExecutionStore } from "@stores/executionStore";
import * as traceSchema from "@algoverse/trace-schema";
import { ExecutionOrchestrator, SubmitOptions, JobStatus, JobResult } from "@algoverse/execution-orchestrator";

interface ExecutionOptions {
  code: string;
  language: traceSchema.Language;
  input?: unknown;
  config?: traceSchema.TraceConfig;
  mode: "run" | "debug" | "visualize";
  onFrame?: (frame: traceSchema.TraceFrame) => void;
  onOutput?: (output: string, type: "stdout" | "stderr") => void;
  onError?: (error: string) => void;
  onComplete?: (trace: traceSchema.TraceDocument) => void;
  onProgress?: (progress: ExecutionProgress) => void;
}

interface ExecutionProgress {
  stage: "queued" | "assigned" | "running" | "completed" | "failed" | "cancelled";
  traceId: string;
  workerId?: string;
  progress?: number;
  message?: string;
}

class ExecutionService {
  private ws: WebSocket | null = null;
  private abortController: AbortController | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private orchestratorUrl: string;
  private currentTraceId: string | null = null;
  private eventSource: EventSource | null = null;

  constructor() {
    this.orchestratorUrl = import.meta.env.VITE_ORCHESTRATOR_URL || "http://localhost:8080";
  }

  async execute(options: ExecutionOptions): Promise<traceSchema.TraceDocument> {
    this.abortController = new AbortController();
    this.currentTraceId = null;

    try {
      const traceId = await this.submitJob(options);
      this.currentTraceId = traceId;

      if (options.onProgress) {
        options.onProgress({
          stage: "queued",
          traceId,
          message: "Job queued, waiting for worker...",
        });
      }

      // Poll for job completion
      const trace = await this.pollForCompletion(traceId, options);
      return trace;
    } catch (error) {
      if (options.onError) {
        options.onError(error instanceof Error ? error.message : "Execution failed");
      }
      throw error;
    }
  }

  private async submitJob(options: ExecutionOptions): Promise<string> {
    const submitOptions: SubmitOptions = {
      type: options.mode === "debug" ? "debug" : "trace",
      priority: "normal",
      trace: options.mode !== "run",
      traceConfig: options.config,
      resourceLimits: options.config ? {
        maxMemoryBytes: options.config.maxMemoryBytes,
        maxWallTimeMs: options.config.maxTimeMs,
        maxCpuTimeMs: options.config.maxTimeMs,
      } : undefined,
      algorithmName: "Algorithm",
      algorithmCategory: "other",
    };

    const response = await fetch(`${this.orchestratorUrl}/api/v1/jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiClient.getToken()}`,
      },
      body: JSON.stringify({
        code: options.code,
        language: options.language,
        input: options.input,
        ...submitOptions,
      }),
      signal: this.abortController?.signal,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Submission failed" }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    const result = await response.json();
    return result.traceId;
  }

  private async pollForCompletion(
    traceId: string,
    options: ExecutionOptions
  ): Promise<traceSchema.TraceDocument> {
    const maxAttempts = 300; // 5 minutes at 1 second intervals
    let attempts = 0;

    while (attempts < maxAttempts) {
      if (this.abortController?.signal.aborted) {
        throw new Error("Execution cancelled");
      }

      try {
        const response = await fetch(`${this.orchestratorUrl}/api/v1/traces/${traceId}`, {
          headers: {
            "Authorization": `Bearer ${apiClient.getToken()}`,
          },
          signal: this.abortController?.signal,
        });

        if (response.ok) {
          const result: JobResult = await response.json();

          if (options.onProgress) {
            options.onProgress({
              stage: result.status as any,
              traceId,
              message: this.getStatusMessage(result.status),
            });
          }

          if (result.status === "completed" && result.trace) {
            if (options.onComplete) {
              options.onComplete(result.trace);
            }
            return result.trace;
          }

          if (result.status === "failed" || result.status === "cancelled" || result.status === "timeout") {
            const error = result.error?.message || `Execution ${result.status}`;
            if (options.onError) {
              options.onError(error);
            }
            throw new Error(error);
          }
        } else if (response.status === 404) {
          // Trace not ready yet
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          throw err;
        }
        // Ignore polling errors, continue polling
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
      attempts++;
    }

    throw new Error("Execution timed out");
  }

  private getStatusMessage(status: string): string {
    switch (status) {
      case "queued":
        return "Waiting for available worker...";
      case "assigned":
        return "Worker assigned, starting execution...";
      case "running":
        return "Executing code...";
      case "completed":
        return "Execution completed";
      case "failed":
        return "Execution failed";
      case "cancelled":
        return "Execution cancelled";
      case "timeout":
        return "Execution timed out";
      default:
        return `Status: ${status}`;
    }
  }

  // Real-time trace streaming via WebSocket
  async connectToTraceStream(traceId: string, options: ExecutionOptions): Promise<void> {
    const wsUrl = `${this.orchestratorUrl.replace("http", "ws")}/ws/trace/${traceId}`;
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      // Subscribe to trace events
      this.ws?.send(JSON.stringify({ type: "subscribe", traceId }));
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleStreamMessage(data, options);
      } catch (err) {
        console.error("Failed to parse WebSocket message:", err);
      }
    };

    this.ws.onerror = (err) => {
      console.error("WebSocket error:", err);
      this.handleReconnect(traceId, options);
    };

    this.ws.onclose = () => {
      this.handleReconnect(traceId, options);
    };
  }

  private handleStreamMessage(data: any, options: ExecutionOptions): void {
    switch (data.type) {
      case "trace_event":
        if (options.onFrame && data.payload) {
          // Convert ATP event to TraceFrame if needed
          options.onFrame(this.convertEventToFrame(data.payload));
        }
        break;
      case "trace_frame":
        if (options.onFrame) {
          options.onFrame(data.payload);
        }
        break;
      case "trace_metadata":
        // Metadata received
        break;
      case "output":
        if (options.onOutput) {
          options.onOutput(data.text, data.stream);
        }
        break;
      case "error":
        if (options.onError) {
          options.onError(data.message);
        }
        break;
      case "trace_complete":
        if (options.onComplete && data.payload) {
          options.onComplete(data.payload);
        }
        this.disconnect();
        break;
    }
  }

  private convertEventToFrame(event: any): traceSchema.TraceFrame {
    // Convert ATP event to TraceFrame format
    return {
      frameId: event.frameId,
      timestamp: event.wallTime,
      relativeTime: event.timestamp,
      location: event.location || { file: "", line: 0, column: 0 },
      callStack: [],
      variables: new Map(),
      events: [event],
      highlights: { nodes: [], edges: [], variables: [], lines: [], annotations: [] },
      metrics: { durationNs: 0, memoryBytes: 0, cpuTimeNs: 0 },
    };
  }

  private async handleReconnect(traceId: string, options: ExecutionOptions): Promise<void> {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      await new Promise((resolve) => setTimeout(resolve, 1000 * this.reconnectAttempts));
      this.connectToTraceStream(traceId, options);
    }
  }

  async stop(): Promise<void> {
    this.abortController?.abort();
    this.disconnect();

    if (this.currentTraceId) {
      try {
        await fetch(`${this.orchestratorUrl}/api/v1/jobs/${this.currentTraceId}/cancel`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiClient.getToken()}`,
          },
        });
      } catch (err) {
        console.error("Failed to cancel job:", err);
      }
    }
  }

  private disconnect(): void {
    this.ws?.close();
    this.ws = null;
    this.eventSource?.close();
    this.eventSource = null;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  getCurrentTraceId(): string | null {
    return this.currentTraceId;
  }
}

export const executionService = new ExecutionService();
export { ExecutionService };
export type { ExecutionOptions, ExecutionProgress };

