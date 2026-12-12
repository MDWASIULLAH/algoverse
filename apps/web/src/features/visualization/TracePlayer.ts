import { Trace, TraceEvent, PlaybackState, AnimationSpeed } from './types/visualization';
import { VisualizationEngine } from './VisualizationEngine';

export interface TracePlayerConfig {
  engine: VisualizationEngine;
  onFrameChange?: (frame: number, events: TraceEvent[]) => void;
  onStateChange?: (state: PlaybackState) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

export class TracePlayer {
  private engine: VisualizationEngine;
  private trace: Trace | null = null;
  private state: PlaybackState = 'stopped';
  private speed: AnimationSpeed = 1;
  private currentFrame = 0;
  private totalFrames = 0;
  private loop = false;
  private animationFrameId: number | null = null;
  private lastTimestamp = 0;
  private frameAccumulator = 0;
  private frameDuration = 1000 / 60;
  private config: TracePlayerConfig;
  private eventFilters = new Set<string>();
  private syncCallbacks = new Set<(frame: number, events: TraceEvent[]) => void>();

  constructor(config: TracePlayerConfig) {
    this.engine = config.engine;
    this.config = config;
  }

  loadTrace(trace: Trace): void {
    this.trace = trace;
    this.totalFrames = trace.totalFrames;
    this.currentFrame = 0;
    this.engine.loadTrace(trace);
    this.config.onFrameChange?.(0, []);
  }

  play(): void {
    if (!this.trace || this.state === 'playing') return;
    this.state = 'playing';
    this.lastTimestamp = performance.now();
    this.config.onStateChange?.(this.state);
    this.tick();
  }

  pause(): void {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.config.onStateChange?.(this.state);
  }

  stop(): void {
    this.pause();
    this.state = 'stopped';
    this.seekTo(0);
    this.config.onStateChange?.(this.state);
  }

  stepForward(): number {
    if (!this.trace) return this.currentFrame;
    const newFrame = this.engine.stepForward();
    this.currentFrame = newFrame;
    this.emitFrameEvents();
    return newFrame;
  }

  stepBackward(): number {
    if (!this.trace) return this.currentFrame;
    const newFrame = this.engine.stepBackward();
    this.currentFrame = newFrame;
    this.emitFrameEvents();
    return newFrame;
  }

  seekTo(frame: number): number {
    if (!this.trace) return this.currentFrame;
    const clampedFrame = Math.max(0, Math.min(frame, this.totalFrames));
    this.currentFrame = this.engine.seekTo(clampedFrame);
    this.emitFrameEvents();
    return this.currentFrame;
  }

  setSpeed(speed: AnimationSpeed): void {
    this.speed = speed;
    this.frameDuration = (1000 / 60) / speed;
  }

  setLoop(loop: boolean): void {
    this.loop = loop;
  }

  getState(): PlaybackState {
    return this.state;
  }

  getSpeed(): AnimationSpeed {
    return this.speed;
  }

  getCurrentFrame(): number {
    return this.currentFrame;
  }

  getTotalFrames(): number {
    return this.totalFrames;
  }

  getProgress(): number {
    return this.totalFrames > 0 ? this.currentFrame / this.totalFrames : 0;
  }

  isPlaying(): boolean {
    return this.state === 'playing';
  }

  addEventFilter(eventType: string): void {
    this.eventFilters.add(eventType);
  }

  removeEventFilter(eventType: string): void {
    this.eventFilters.delete(eventType);
  }

  clearEventFilters(): void {
    this.eventFilters.clear();
  }

  onSync(callback: (frame: number, events: TraceEvent[]) => void): () => void {
    this.syncCallbacks.add(callback);
    return () => this.syncCallbacks.delete(callback);
  }

  private tick(): void {
    if (this.state !== 'playing' || !this.trace) return;

    const now = performance.now();
    const delta = now - this.lastTimestamp;
    this.lastTimestamp = now;
    this.frameAccumulator += delta;

    while (this.frameAccumulator >= this.frameDuration) {
      this.frameAccumulator -= this.frameDuration;
      this.advanceFrame();
    }

    this.animationFrameId = requestAnimationFrame(() => this.tick());
  }

  private advanceFrame(): void {
    if (!this.trace) return;

    if (this.currentFrame >= this.totalFrames) {
      if (this.loop) {
        this.seekTo(0);
      } else {
        this.pause();
        this.config.onComplete?.();
        return;
      }
    }

    this.currentFrame = this.engine.stepForward();
    this.emitFrameEvents();
  }

  private emitFrameEvents(): void {
    if (!this.trace) return;
    const events = this.trace.events.filter(e => e.frame === this.currentFrame);
    const filteredEvents = this.eventFilters.size > 0
      ? events.filter(e => this.eventFilters.has(e.type))
      : events;

    this.config.onFrameChange?.(this.currentFrame, filteredEvents);
    for (const callback of this.syncCallbacks) {
      callback(this.currentFrame, filteredEvents);
    }
  }

  dispose(): void {
    this.pause();
    this.trace = null;
    this.syncCallbacks.clear();
    this.eventFilters.clear();
  }
}

export function createTracePlayer(engine: VisualizationEngine, config?: Partial<TracePlayerConfig>): TracePlayer {
  return new TracePlayer({ engine, ...config });
}

