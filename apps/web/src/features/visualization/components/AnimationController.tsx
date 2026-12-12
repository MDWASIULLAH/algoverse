import React, { useCallback, useMemo } from 'react';
import { useVisualizationStore } from '../stores/visualizationStore';
import { PlaybackState, AnimationSpeed } from '../types/visualization';

interface AnimationControllerProps {
  className?: string;
  showSpeedControl?: boolean;
  showLoopControl?: boolean;
  showFrameInfo?: boolean;
  compact?: boolean;
  onFrameChange?: (frame: number) => void;
  onStateChange?: (state: PlaybackState) => void;
}

const SPEED_OPTIONS: { value: AnimationSpeed; label: string }[] = [
  { value: 0.1, label: '0.1x' },
  { value: 0.25, label: '0.25x' },
  { value: 0.5, label: '0.5x' },
  { value: 0.75, label: '0.75x' },
  { value: 1, label: '1x' },
  { value: 1.5, label: '1.5x' },
  { value: 2, label: '2x' },
  { value: 3, label: '3x' },
  { value: 4, label: '4x' },
  { value: 5, label: '5x' },
];

export const AnimationController: React.FC<AnimationControllerProps> = ({
  className,
  showSpeedControl = true,
  showLoopControl = true,
  showFrameInfo = true,
  compact = false,
  onFrameChange,
  onStateChange,
}) => {
  const playbackState = useVisualizationStore(s => s.playbackState);
  const animationSpeed = useVisualizationStore(s => s.animationSpeed);
  const currentFrame = useVisualizationStore(s => s.currentFrame);
  const totalFrames = useVisualizationStore(s => s.totalFrames);
  const loop = useVisualizationStore(s => s.loop);

  const setPlaybackState = useVisualizationStore(s => s.setPlaybackState);
  const setAnimationSpeed = useVisualizationStore(s => s.setAnimationSpeed);
  const setCurrentFrame = useVisualizationStore(s => s.setCurrentFrame);
  const setLoop = useVisualizationStore(s => s.setLoop);
  const stepForward = useVisualizationStore(s => s.engine?.stepForward.bind(s.engine));
  const stepBackward = useVisualizationStore(s => s.engine?.stepBackward.bind(s.engine));

  const handlePlay = useCallback(() => {
    setPlaybackState('playing');
    onStateChange?.('playing');
  }, [setPlaybackState, onStateChange]);

  const handlePause = useCallback(() => {
    setPlaybackState('paused');
    onStateChange?.('paused');
  }, [setPlaybackState, onStateChange]);

  const handleStop = useCallback(() => {
    setPlaybackState('stopped');
    onStateChange?.('stopped');
  }, [setPlaybackState, onStateChange]);

  const handleStepForward = useCallback(() => {
    const newFrame = stepForward?.() ?? currentFrame + 1;
    setCurrentFrame(newFrame);
    onFrameChange?.(newFrame);
  }, [stepForward, currentFrame, setCurrentFrame, onFrameChange]);

  const handleStepBackward = useCallback(() => {
    const newFrame = stepBackward?.() ?? currentFrame - 1;
    setCurrentFrame(newFrame);
    onFrameChange?.(newFrame);
  }, [stepBackward, currentFrame, setCurrentFrame, onFrameChange]);

  const handleSpeedChange = useCallback((speed: AnimationSpeed) => {
    setAnimationSpeed(speed);
  }, [setAnimationSpeed]);

  const handleLoopChange = useCallback((checked: boolean) => {
    setLoop(checked);
  }, [setLoop]);

  const handleSeek = useCallback((frame: number) => {
    setCurrentFrame(frame);
    onFrameChange?.(frame);
  }, [setCurrentFrame, onFrameChange]);

  const progress = totalFrames > 0 ? (currentFrame / totalFrames) * 100 : 0;

  const controlButtonStyle: React.CSSProperties = {
    padding: compact ? '0.25rem 0.5rem' : '0.5rem 1rem',
    margin: '0.25rem',
    border: 'none',
    borderRadius: '0.375rem',
    background: '#1E293B',
    color: '#F8FAFC',
    cursor: 'pointer',
    fontSize: compact ? '0.75rem' : '0.875rem',
    transition: 'all 0.15s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  };

  const selectStyle: React.CSSProperties = {
    padding: '0.25rem 0.5rem',
    margin: '0.25rem',
    border: '1px solid #334155',
    borderRadius: '0.375rem',
    background: '#0F172A',
    color: '#F8FAFC',
    fontSize: compact ? '0.75rem' : '0.875rem',
    cursor: 'pointer',
  };

  const sliderStyle: React.CSSProperties = {
    flex: 1,
    margin: '0 0.5rem',
    accentColor: '#06B6D4',
    height: '4px',
  };

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: compact ? 'column' : 'row',
        alignItems: 'center',
        gap: compact ? '0.5rem' : '1rem',
        padding: compact ? '0.5rem' : '1rem',
        background: '#0F172A',
        borderRadius: '0.5rem',
        border: '1px solid #1E293B',
        flexWrap: 'wrap',
      }}
      role="region"
      aria-label="Animation playback controls"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
        <button
          onClick={handleStepBackward}
          disabled={playbackState === 'playing' || currentFrame <= 0}
          style={controlButtonStyle}
          aria-label="Step backward"
          title="Step backward (?)"
        >
          ?
        </button>
        <button
          onClick={playbackState === 'playing' ? handlePause : handlePlay}
          style={{
            ...controlButtonStyle,
            background: playbackState === 'playing' ? '#F59E0B' : '#22C55E',
            color: '#0F172A',
            fontWeight: 'bold',
          }}
          aria-label={playbackState === 'playing' ? 'Pause' : 'Play'}
          title={playbackState === 'playing' ? 'Pause (Space)' : 'Play (Space)'}
        >
          {playbackState === 'playing' ? '?' : '?'}
        </button>
        <button
          onClick={handleStop}
          disabled={playbackState === 'stopped'}
          style={controlButtonStyle}
          aria-label="Stop"
          title="Stop (S)"
        >
          ?
        </button>
        <button
          onClick={handleStepForward}
          disabled={playbackState === 'playing' || currentFrame >= totalFrames}
          style={controlButtonStyle}
          aria-label="Step forward"
          title="Step forward (?)"
        >
          ?
        </button>
      </div>

      {showFrameInfo && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#94A3B8', fontSize: compact ? '0.75rem' : '0.875rem' }}>
          <span>Frame: {currentFrame} / {totalFrames}</span>
          <input
            type="range"
            min={0}
            max={totalFrames}
            value={currentFrame}
            onChange={e => handleSeek(Number(e.target.value))}
            style={sliderStyle}
            aria-label="Timeline scrubber"
          />
          <span>{progress.toFixed(1)}%</span>
        </div>
      )}

      {showSpeedControl && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <select
            value={animationSpeed}
            onChange={e => handleSpeedChange(Number(e.target.value) as AnimationSpeed)}
            style={selectStyle}
            aria-label="Animation speed"
          >
            {SPEED_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )}

      {showLoopControl && (
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#F8FAFC', fontSize: compact ? '0.75rem' : '0.875rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={loop}
            onChange={e => handleLoopChange(e.target.checked)}
            style={{ accentColor: '#06B6D4', width: '1rem', height: '1rem' }}
            aria-label="Loop playback"
          />
          Loop
        </label>
      )}

      {playbackState === 'playing' && (
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22C55E', animation: 'pulse 1s infinite' }} aria-hidden="true" />
      )}
    </div>
  );
};

export default AnimationController;

