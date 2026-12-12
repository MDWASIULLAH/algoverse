import { useState, useCallback, useMemo } from "react";
import { useExecutionStore } from "@stores/executionStore";
import * as traceSchema from "@algoverse/trace-schema";

interface UseTraceReturn {
  trace: traceSchema.TraceDocument | null;
  frames: traceSchema.TraceFrame[];
  currentFrameIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  totalDuration: number;
  loadTrace: (trace: traceSchema.TraceDocument) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  goToFrame: (index: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  getCurrentFrame: () => traceSchema.TraceFrame | null;
  getFrameAtTime: (time: number) => traceSchema.TraceFrame | null;
}

export function useTrace(): UseTraceReturn {
  const {
    trace,
    frames,
    currentFrameIndex,
    isPlaying,
    playbackSpeed,
    setTrace,
    setPlaybackState,
    setCurrentFrameIndex,
    setPlaybackSpeed,
  } = useExecutionStore();

  const totalDuration = useMemo(() => {
    if (!frames.length) return 0;
    return frames.reduce((sum, frame) => sum + frame.metrics.durationNs, 0);
  }, [frames]);

  const loadTrace = useCallback((newTrace: traceSchema.TraceDocument) => {
    setTrace(newTrace);
    if (newTrace.frames && newTrace.frames.length > 0) {
      setCurrentFrameIndex(0);
      setPlaybackState({ isPlaying: false });
    }
  }, [setTrace, setCurrentFrameIndex, setPlaybackState]);

  const play = useCallback(() => {
    if (frames.length > 0 && currentFrameIndex < frames.length - 1) {
      setPlaybackState({ isPlaying: true });
    }
  }, [frames.length, currentFrameIndex, setPlaybackState]);

  const pause = useCallback(() => {
    setPlaybackState({ isPlaying: false });
  }, [setPlaybackState]);

  const stop = useCallback(() => {
    setPlaybackState({ isPlaying: false });
    setCurrentFrameIndex(0);
  }, [setPlaybackState, setCurrentFrameIndex]);

  const stepForward = useCallback(() => {
    if (currentFrameIndex < frames.length - 1) {
      setCurrentFrameIndex(currentFrameIndex + 1);
    }
  }, [currentFrameIndex, frames.length, setCurrentFrameIndex]);

  const stepBackward = useCallback(() => {
    if (currentFrameIndex > 0) {
      setCurrentFrameIndex(currentFrameIndex - 1);
    }
  }, [currentFrameIndex, setCurrentFrameIndex]);

  const goToFrame = useCallback((index: number) => {
    const clampedIndex = Math.max(0, Math.min(index, frames.length - 1));
    setCurrentFrameIndex(clampedIndex);
  }, [frames.length, setCurrentFrameIndex]);

  const setSpeed = useCallback((speed: number) => {
    setPlaybackSpeed(Math.max(0.1, Math.min(10, speed)));
  }, [setPlaybackSpeed]);

  const getCurrentFrame = useCallback(() => {
    return frames[currentFrameIndex] ?? null;
  }, [frames, currentFrameIndex]);

  const getFrameAtTime = useCallback((time: number) => {
    let accumulated = 0;
    for (const frame of frames) {
      accumulated += frame.metrics.durationNs;
      if (accumulated >= time) return frame;
    }
    return frames[frames.length - 1] ?? null;
  }, [frames]);

  return {
    trace,
    frames,
    currentFrameIndex,
    isPlaying,
    playbackSpeed,
    totalDuration,
    loadTrace,
    play,
    pause,
    stop,
    stepForward,
    stepBackward,
    goToFrame,
    setPlaybackSpeed: setSpeed,
    getCurrentFrame,
    getFrameAtTime,
  };
}