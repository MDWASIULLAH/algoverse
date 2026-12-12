import { useMemo } from "react";
import { Play, Pause, Square, SkipBack, SkipForward, RotateCcw, Bug, Zap, Eye, Maximize2, Minimize2, Settings, Terminal, Bug as BugIcon } from "lucide-react";
import { clsx } from "clsx";

interface DebugToolbarProps {
  status: "idle" | "running" | "paused" | "debugging" | "visualizing";
  onRun: () => void;
  onDebug: () => void;
  onVisualize: () => void;
  onStop: () => void;
  onStepOver: () => void;
  onStepInto: () => void;
  onStepOut: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onToggleConsole: () => void;
  onToggleFullscreen: () => void;
  isFullscreen: boolean;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  showConsole: boolean;
  breakpointCount: number;
}

export function DebugToolbar({
  status,
  onRun,
  onDebug,
  onVisualize,
  onSquare,
  onStepOver,
  onStepInto,
  onStepOut,
  onRestart,
  onSettings,
  onToggleConsole,
  onToggleFullscreen,
  isFullscreen,
  playbackSpeed,
  onSpeedChange,
  showConsole,
  breakpointCount,
}: DebugToolbarProps) {
  const isRunning = status === "running" || status === "debugging" || status === "visualizing";
  const isPaused = status === "paused" || status === "debugging";

  const speeds = [0.25, 0.5, 1, 2, 4];

  const primaryAction = useMemo(() => {
    switch (status) {
      case "idle":
        return { label: "Run", icon: Play, onClick: onRun, variant: "primary" };
      case "running":
        return { label: "Pause", icon: Pause, onClick: onSquare, variant: "secondary" };
      case "paused":
        return { label: "Continue", icon: Play, onClick: onRun, variant: "primary" };
      case "debugging":
        return { label: "Continue", icon: Play, onClick: onRun, variant: "primary" };
      case "visualizing":
        return { label: "Pause", icon: Pause, onClick: onSquare, variant: "secondary" };
      default:
        return { label: "Run", icon: Play, onClick: onRun, variant: "primary" };
    }
  }, [status, onRun, onStop]);

  return (
    <div className="debug-toolbar flex items-center gap-2 px-4 py-2 bg-bg-primary border-b border-editor-border">
      <div className="toolbar-group flex items-center gap-1 mr-4 border-r border-border-primary pr-4">
        <button
          type="button"
          onClick={primaryAction.onClick}
          disabled={status === "running" || status === "visualizing"}
          className={clsx(
            "toolbar-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm transition-all",
            primaryAction.variant === "primary"
              ? "bg-brand-primary text-brand-on-primary hover:bg-brand-primary-hover"
              : "bg-error-icon text-white hover:bg-error/90"
          )}
          aria-label={primaryAction.label}
        >
          <primaryAction.icon className="w-4 h-4" />
          <span className="hidden sm:inline">{primaryAction.label}</span>
        </button>

        <button
          type="button"
          onClick={onDebug}
          disabled={isRunning}
          className="toolbar-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm bg-bg-tertiary text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors disabled:opacity-50"
          aria-label="Debug"
        >
          <BugIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Debug</span>
        </button>

        <button
          type="button"
          onClick={onVisualize}
          disabled={isRunning}
          className="toolbar-btn flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm bg-bg-tertiary text-text-secondary hover:bg-bg-secondary hover:text-text-primary transition-colors disabled:opacity-50"
          aria-label="Visualize"
        >
          <Eye className="w-4 h-4" />
          <span className="hidden sm:inline">Visualize</span>
        </button>
      </div>

      <div className="toolbar-group flex items-center gap-1 mr-4 border-r border-border-primary pr-4">
        <button
          type="button"
          onClick={onStop}
          disabled={!isRunning}
          className="toolbar-btn p-2 rounded-lg text-text-tertiary hover:text-error-icon hover:bg-error-bg/10 transition-colors disabled:opacity-50"
          aria-label="Stop"
        >
          <Square className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onRestart}
          disabled={!isRunning && status !== "paused"}
          className="toolbar-btn p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors disabled:opacity-50"
          aria-label="Restart"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="toolbar-group flex items-center gap-1 mr-4 border-r border-border-primary pr-4">
        <button
          type="button"
          onClick={onStepOver}
          disabled={!isPaused}
          className="toolbar-btn p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors disabled:opacity-50"
          aria-label="Step Over (F10)"
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onStepInto}
          disabled={!isPaused}
          className="toolbar-btn p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors disabled:opacity-50"
          aria-label="Step Into (F11)"
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onStepOut}
          disabled={!isPaused}
          className="toolbar-btn p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors disabled:opacity-50"
          aria-label="Step Out (Shift+F11)"
        >
          <SkipBack className="w-4 h-4" />
        </button>
      </div>

      <div className="toolbar-group flex items-center gap-1 mr-4 border-r border-border-primary pr-4">
        <div className="relative">
          <button
            type="button"
            onClick={() => {}}
            className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-text-secondary bg-bg-tertiary rounded hover:bg-bg-secondary transition-colors"
            aria-label="Playback speed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{playbackSpeed}x</span>
          </button>
        </div>

        {breakpointCount > 0 && (
          <span className="badge badge-warning px-2 py-1 text-xs">
            <BugIcon className="w-3.5 h-3.5 mr-1" />
            {breakpointCount}
          </span>
        )}
      </div>

      <div className="toolbar-group flex items-center gap-1 ml-auto">
        <button
          type="button"
          onClick={onToggleConsole}
          className={clsx(
            "toolbar-btn p-2 rounded-lg transition-colors",
            showConsole ? "bg-brand-primary-light text-brand-primary" : "text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary"
          )}
          aria-label="Toggle Console"
          aria-pressed={showConsole}
        >
          <Terminal className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="toolbar-btn p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
          aria-label={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onSettings}
          className="toolbar-btn p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
          aria-label="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      <div className="toolbar-status flex items-center gap-2 ml-4 text-xs text-text-tertiary">
        <span className={clsx("flex items-center gap-1 px-2 py-1 rounded", status === "running" ? "bg-success-bg text-success-text" : status === "paused" ? "bg-warning-bg text-warning-text" : status === "debugging" ? "bg-brand-primary-light text-brand-primary" : status === "visualizing" ? "bg-info-bg text-info-text" : "bg-bg-tertiary")}>
          {status === "running" && <span className="w-1.5 h-1.5 rounded-full bg-success-icon animate-pulse" />}
          {status === "paused" && <span className="w-1.5 h-1.5 rounded-full bg-warning-icon animate-bounce" />}
          {status === "debugging" && <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />}
          {status === "visualizing" && <span className="w-1.5 h-1.5 rounded-full bg-info-icon animate-pulse" />}
          <span className="capitalize">{status}</span>
        </span>
      </div>
    </div>
  );
}