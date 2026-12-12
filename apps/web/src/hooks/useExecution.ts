import { useState, useCallback, useRef, useEffect } from "react";
import { apiClient } from "@services/api";
import { useExecutionStore } from "@stores/executionStore";
import * as traceSchema from "@algoverse/trace-schema";

interface ExecutionResult {
  traceId: string;
  status: traceSchema.ExecutionStatus;
  output: string;
  error?: string;
  trace?: traceSchema.TraceDocument;
}

interface UseExecutionReturn {
  execute: (code: string, language: traceSchema.Language, input?: unknown, config?: traceSchema.TraceConfig) => Promise<ExecutionResult>;
  debug: (code: string, language: traceSchema.Language, input?: unknown, config?: traceSchema.TraceConfig) => Promise<ExecutionResult>;
  visualize: (code: string, language: traceSchema.Language, input?: unknown, config?: traceSchema.TraceConfig) => Promise<ExecutionResult>;
  stop: () => Promise<void>;
  isExecuting: boolean;
  currentExecution: ExecutionResult | null;
  error: string | null;
}

export function useExecution(): UseExecutionReturn {
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentExecution, setCurrentExecution] = useState<ExecutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const { setCurrentTrace, setPlaybackState, addFrame } = useExecutionStore();

  const connectWebSocket = useCallback((traceId: string) => {
    const wsUrl = `${import.meta.env.VITE_WS_URL ?? "ws://localhost:8001"}/ws/trace/${traceId}`;
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "frame") {
          addFrame(data.frame);
        } else if (data.type === "complete") {
          setPlaybackState({ isPlaying: false });
        } else if (data.type === "error") {
          setError(data.message);
        }
      } catch (e) {
        console.error("Failed to parse WebSocket message:", e);
      }
    };

    wsRef.current.onerror = (err) => {
      console.error("WebSocket error:", err);
      setError("Connection lost");
    };
  }, [addFrame, setPlaybackState]);

  const disconnectWebSocket = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  const execute = useCallback(async (
    code: string,
    language: traceSchema.Language,
    input?: unknown,
    config?: traceSchema.TraceConfig
  ): Promise<ExecutionResult> => {
    setIsExecuting(true);
    setError(null);
    abortControllerRef.current = new AbortController();

    try {
      const response = await apiClient.execute({
        code,
        language,
        input,
        config: {
          maxSteps: 10000,
          maxTimeMs: 30000,
          captureVariables: true,
          captureCallStack: true,
          captureMemory: false,
          ...config,
        },
      });

      const result: ExecutionResult = {
        traceId: response.traceId,
        status: response.status,
        output: response.output,
        error: response.error,
        trace: response.trace,
      };

      setCurrentExecution(result);

      if (response.trace) {
        setCurrentTrace(response.trace);
        if (config?.captureVariables !== false) {
          connectWebSocket(response.traceId);
        }
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Execution failed";
      setError(message);
      return { traceId: "", status: "failed", output: "", error: message };
    } finally {
      setIsExecuting(false);
    }
  }, [setCurrentTrace, connectWebSocket]);

  const debug = useCallback(async (
    code: string,
    language: traceSchema.Language,
    input?: unknown,
    config?: traceSchema.TraceConfig
  ): Promise<ExecutionResult> => {
    setIsExecuting(true);
    setError(null);

    try {
      const response = await apiClient.debug({
        code,
        language,
        input,
        config: {
          maxSteps: 10000,
          maxTimeMs: 30000,
          captureVariables: true,
          captureCallStack: true,
          captureMemory: true,
          ...config,
        },
      });

      const result: ExecutionResult = {
        traceId: response.traceId,
        status: response.status,
        output: response.output,
        error: response.error,
        trace: response.trace,
      };

      setCurrentExecution(result);

      if (response.trace) {
        setCurrentTrace(response.trace);
        connectWebSocket(response.traceId);
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Debug failed";
      setError(message);
      return { traceId: "", status: "failed", output: "", error: message };
    } finally {
      setIsExecuting(false);
    }
  }, [setCurrentTrace, connectWebSocket]);

  const visualize = useCallback(async (
    code: string,
    language: traceSchema.Language,
    input?: unknown,
    config?: traceSchema.TraceConfig
  ): Promise<ExecutionResult> => {
    setIsExecuting(true);
    setError(null);

    try {
      const response = await apiClient.visualize({
        code,
        language,
        input,
        config: {
          maxSteps: 10000,
          maxTimeMs: 30000,
          captureVariables: true,
          captureCallStack: true,
          captureMemory: false,
          ...config,
        },
      });

      const result: ExecutionResult = {
        traceId: response.traceId,
        status: response.status,
        output: response.output,
        error: response.error,
        trace: response.trace,
      };

      setCurrentExecution(result);

      if (response.trace) {
        setCurrentTrace(response.trace);
        connectWebSocket(response.traceId);
      }

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Visualization failed";
      setError(message);
      return { traceId: "", status: "failed", output: "", error: message };
    } finally {
      setIsExecuting(false);
    }
  }, [setCurrentTrace, connectWebSocket]);

  const stop = useCallback(async () => {
    abortControllerRef.current?.abort();
    disconnectWebSocket();
    await apiClient.stopExecution();
    setIsExecuting(false);
    setPlaybackState({ isPlaying: false });
  }, [disconnectWebSocket, setPlaybackState]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      disconnectWebSocket();
    };
  }, [disconnectWebSocket]);

  return {
    execute,
    debug,
    visualize,
    stop,
    isExecuting,
    currentExecution,
    error,
  };
}

import { useState, useRef } from "react";