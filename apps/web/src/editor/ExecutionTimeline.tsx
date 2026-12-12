import { useMemo, useCallback, useRef, useEffect, useState } from "react";
import { Play, Pause, Square, SkipBack, SkipForward, RotateCcw, Minus, Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { clsx } from "clsx";
import * as traceSchema from "@algoverse/trace-schema";

interface TraceFrame {
  frameId: number;
  timestamp: string;
  relativeTime: number;
  location: traceSchema.SourceLocation;
  highlights: traceSchema.VisualizationHints;
  metrics: traceSchema.FrameMetrics;
}

interface ExecutionTimelineProps {
  frames: TraceFrame[];
  currentFrame: number;
  onFrameChange: (frame: number) => void;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  isPlaying: boolean;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  totalDuration: number;
}

export function ExecutionTimeline({
  frames,
  currentFrame,
  onFrameChange,
  onPlay,
  onPause,
  onStop,
  onStepBack,
  onStepForward,
  isPlaying,
  playbackSpeed,
  onSpeedChange,
  totalDuration,
}: ExecutionTimelineProps) {
  const sliderRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    onFrameChange(value);
  }, [onFrameChange]);

  const handleSliderMouseDown = () => setIsDragging(true);
  const handleSliderMouseUp = () => setIsDragging(false);

  useEffect(() => {
    if (sliderRef.current && !isDragging) {
      sliderRef.current.value = currentFrame.toString();
    }
  }, [currentFrame, isDragging]);

  const formatTime = (ns: number) => {
    const ms = ns / 1e6;
    if (ms < 1000) return ms.toFixed(1) + "ms";
    const s = ms / 1000;
    if (s < 60) return s.toFixed(1) + "s";
    const m = Math.floor(s / 60);
    const rem = (s % 60).toFixed(1);
    return m + ":" + rem.padStart(4, "0");
  };

  const speeds = [0.25, 0.5, 1, 2, 4];

  return (
    <div className="execution-timeline flex flex-col h-full bg-bg-primary border-t border-editor-border">
      <div className="timeline-controls flex items-center justify-between px-3 py-2 border-b border-editor-border">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onStepBack} disabled={currentFrame === 0} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary disabled:opacity-50" aria-label="Step back"><SkipBack className="w-4 h-4" /></button>
          <button type="button" onClick={isPlaying ? onPause : onPlay} className="p-2 rounded bg-brand-primary text-brand-on-primary hover:bg-brand-primary-hover transition-colors" aria-label={isPlaying ? "Pause" : "Play"}>
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          <button type="button" onClick={onStepForward} disabled={currentFrame >= frames.length - 1} className="p-1.5 rounded text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary disabled:opacity-50" aria-label="Step forward"><SkipForward className="w-4 h-4" /></button>
          <button type="button" onClick={onStop} className="p-1.5 rounded text-text-tertiary hover:text-error-icon hover:bg-error-bg/10" aria-label="Stop"><Square className="w-4 h-4" /></button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button type="button" onClick={() => setShowSpeedMenu(!showSpeedMenu)} className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-text-secondary bg-bg-tertiary rounded hover:bg-bg-secondary transition-colors" aria-label="Playback speed" aria-expanded={showSpeedMenu}>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{playbackSpeed}x</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {showSpeedMenu && (
              <div className="absolute bottom-full left-0 mb-1 bg-bg-primary border border-border-primary rounded-lg shadow-dropdown z-popover py-1 animate-fade-in">
                {speeds.map((speed) => (
                  <button key={speed} type="button" onClick={() => { onSpeedChange(speed); setShowSpeedMenu(false); }} className={clsx("w-full px-3 py-1.5 text-sm text-left transition-colors", playbackSpeed === speed ? "bg-brand-primary-light text-brand-primary" : "text-text-primary hover:bg-bg-tertiary")}>{speed}x</button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 px-2 py-1 text-xs font-mono text-text-secondary bg-bg-tertiary rounded">
            <span>{formatTime(frames[currentFrame]?.metrics?.durationNs || 0)}</span>
            <span className="text-text-tertiary">/</span>
            <span>{formatTime(totalDuration)}</span>
          </div>
        </div>
      </div>

      <div className="timeline-slider-container flex-1 flex items-center px-3 py-2">
        <input
          ref={sliderRef}
          type="range"
          min={0}
          max={frames.length - 1}
          value={currentFrame}
          onChange={handleSliderChange}
          onMouseDown={handleSliderMouseDown}
          onMouseUp={handleSliderMouseUp}
          onTouchStart={handleSliderMouseDown}
          onTouchEnd={handleSliderMouseUp}
          className="flex-1 h-2 appearance-none bg-bg-tertiary rounded-full cursor-pointer accent-brand-primary"
          aria-label="Execution timeline"
        />
      </div>

      <div className="timeline-markers px-3 pb-2 border-b border-editor-border">
        <div className="flex items-center justify-between text-xs text-text-tertiary">
          <span>Frame 0</span>
          <span>Frame {frames.length - 1}</span>
        </div>
        <div className="timeline-markers-bar h-1 bg-bg-tertiary rounded-full mt-1 relative overflow-hidden">
          {frames.map((frame, index) => {
            const hasHighlight = frame.highlights.nodes.length > 0 || frame.highlights.edges.length > 0;
            return (
              <div
                key={frame.frameId}
                className={clsx("absolute top-0 bottom-0", hasHighlight ? "bg-brand-primary" : "bg-border-primary")}
                style={{ left: (index / (frames.length - 1)) * 100 + "%", width: 100 / (frames.length - 1) + "%" }}
              />
            );
          })}
          <div className="absolute top-0 bottom-0 w-0.5 bg-brand-primary pointer-events-none" style={{ left: (currentFrame / (frames.length - 1)) * 100 + "%" }} />
        </div>
      </div>

      <div className="timeline-events flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
        {frames.map((frame, index) => (
          <div
            key={frame.frameId}
            className={clsx(
              "timeline-event p-2 rounded border transition-colors cursor-pointer",
              index === currentFrame
                ? "bg-brand-primary-light/20 border-brand-primary"
                : "border-transparent hover:border-border-primary hover:bg-bg-tertiary"
            )}
            onClick={() => onFrameChange(index)}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-text-primary">Frame {frame.frameId}</span>
              <span className="font-mono text-xs text-text-tertiary">{formatTime(frame.metrics.durationNs)}</span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-xs text-text-secondary">
              <span className="font-mono truncate">{frame.location.file}:{frame.location.line}</span>
              {frame.highlights.nodes.length > 0 && (
                <span className="flex items-center gap-1 text-brand-primary">
                  <ChevronRight className="w-3 h-3" />
                  {frame.highlights.nodes.length} nodes
                </span>
              )}
              {frame.highlights.edges.length > 0 && (
                <span className="flex items-center gap-1 text-warning-icon">
                  <ChevronRight className="w-3 h-3" />
                  {frame.highlights.edges.length} edges
                </span>
              )}
              {frame.highlights.variables.length > 0 && (
                <span className="flex items-center gap-1 text-info-icon">
                  <ChevronRight className="w-3 h-3" />
                  {frame.highlights.variables.length} vars
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}