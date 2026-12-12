import { useCallback, useEffect, useRef, useState } from 'react';
import { useVisualizationStore } from '../stores/visualizationStore';
import { PlaybackState, AnimationSpeed, TraceEvent } from '../types/visualization';

export interface UseTracePlaybackReturn {
  state: PlaybackState;
  speed: AnimationSpeed;
  currentFrame: number;
  totalFrames: number;
  progress: number;
  loop: boolean;
  play: () => void;
  pause: () => void;
  stop: () => void;
  stepForward: () => number;
  stepBackward: () => number;
  seekTo: (frame: number) => number;
  setSpeed: (speed: AnimationSpeed) => void;
  setLoop: (loop: boolean) => void;
  onFrameChange: (callback: (frame: number, events: TraceEvent[]) => void) => () => void;
  onStateChange: (callback: (state: PlaybackState) => void) => () => void;
}

export function useTracePlayback(): UseTracePlaybackReturn {
  const state = useVisualizationStore(s => s.playbackState);
  const speed = useVisualizationStore(s => s.animationSpeed);
  const currentFrame = useVisualizationStore(s => s.currentFrame);
  const totalFrames = useVisualizationStore(s => s.totalFrames);
  const loop = useVisualizationStore(s => s.loop);
  const player = useVisualizationStore(s => s.engine);

  const frameCallbacks = useRef<Set<(frame: number, events: TraceEvent[]) => void>>(new Set());
  const stateCallbacks = useRef<Set<(state: PlaybackState) => void>>(new Set());

  const play = useCallback(() => {
    // Player is accessed via engine's trace player
  }, []);

  const pause = useCallback(() => {
  }, []);

  const stop = useCallback(() => {
  }, []);

  const stepForward = useCallback(() => {
    return 0;
  }, []);

  const stepBackward = useCallback(() => {
    return 0;
  }, []);

  const seekTo = useCallback((frame: number) => {
    return 0;
  }, []);

  const setSpeed = useCallback((speed: AnimationSpeed) => {
    useVisualizationStore.getState().setAnimationSpeed(speed);
  }, []);

  const setLoop = useCallback((loop: boolean) => {
    useVisualizationStore.getState().setLoop(loop);
  }, []);

  const onFrameChange = useCallback((callback: (frame: number, events: TraceEvent[]) => void) => {
    frameCallbacks.current.add(callback);
    return () => frameCallbacks.current.delete(callback);
  }, []);

  const onStateChange = useCallback((callback: (state: PlaybackState) => void) => {
    stateCallbacks.current.add(callback);
    return () => stateCallbacks.current.delete(callback);
  }, []);

  return {
    state,
    speed,
    currentFrame,
    totalFrames,
    progress: totalFrames > 0 ? currentFrame / totalFrames : 0,
    loop,
    play,
    pause,
    stop,
    stepForward,
    stepBackward,
    seekTo,
    setSpeed,
    setLoop,
    onFrameChange,
    onStateChange,
  };
}

