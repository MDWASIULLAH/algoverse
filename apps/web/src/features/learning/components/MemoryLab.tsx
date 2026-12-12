import { useState, useCallback, useMemo, useEffect } from "react";
import { clsx } from "clsx";
import { Play, Pause, RefreshCw, Database, Zap, TrendingUp, BarChart2, Download, Code, AlertTriangle } from "lucide-react";
import { MemoryLabExperiment, MemoryLabSnapshot, AllocatedObject, MemoryLeak } from "./types";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { CodeBlock } from "../../mentor/CodeBlock";

interface MemoryLabProps {
  experiment: MemoryLabExperiment | null;
  onStart: (code: string, language: string) => void;
  onSnapshot: () => void;
  className?: string;
}

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

export function MemoryLab({ experiment, onStart, onSnapshot, className }: MemoryLabProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [snapshots, setSnapshots] = useState<MemoryLabSnapshot[]>([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState<MemoryLabSnapshot | null>(null);
  const [showObjects, setShowObjects] = useState(false);

  useEffect(() => {
    if (experiment) {
      setSnapshots(experiment.snapshots);
    }
  }, [experiment]);

  const handleStart = useCallback(() => {
    if (!experiment) return;
    setIsRunning(true);
    onStart(experiment.code, experiment.language);
  }, [experiment, onStart]);

  const handleSnapshot = useCallback(() => {
    onSnapshot();
  }, [onSnapshot]);

  const handleStop = useCallback(() => {
    setIsRunning(false);
  }, []);

  const latestSnapshot = useMemo(() => snapshots[snapshots.length - 1] || null, [snapshots]);
  const memoryGrowth = useMemo(() => {
    if (snapshots.length < 2) return 0;
    const first = snapshots[0].heapUsed;
    const last = snapshots[snapshots.length - 1].heapUsed;
    return last - first;
  }, [snapshots]);

  const gcEvents = useMemo(() => snapshots.flatMap((s) => s.gcEvents), [snapshots]);
  const totalGCFreed = gcEvents.reduce((sum, e) => sum + e.freedBytes, 0);

  if (!experiment) {
    return (
      <Card className={clsx("border-border-primary bg-bg-secondary h-full", className)}>
        <div className="flex h-full items-center justify-center p-8 text-text-tertiary">
          <div className="text-center">
            <Database className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg">No active experiment</p>
            <p className="text-sm mt-1">Start a memory experiment to visualize allocations</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={clsx("border-border-primary bg-bg-secondary h-full flex flex-col", className)}>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-lg">
              <Database className="w-5 h-5 text-brand-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Memory Lab</h3>
              <p className="text-sm text-text-secondary">{experiment.name}</p>
            </div>
          </div>
          <span className={clsx("px-2 py-1 text-xs font-medium rounded-full", isRunning ? "bg-brand-primary/20 text-brand-primary" : "bg-bg-tertiary text-text-secondary")}>
            {isRunning ? "Running" : "Stopped"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-bg-primary border border-editor-border rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-text-tertiary">Heap Used</span>
              <Database className="w-4 h-4 text-text-tertiary" />
            </div>
            <p className="font-mono text-xl font-medium">{latestSnapshot ? formatBytes(latestSnapshot.heapUsed) : "—"}</p>
          </div>
          <div className="p-3 bg-bg-primary border border-editor-border rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-text-tertiary">Heap Total</span>
              <Database className="w-4 h-4 text-text-tertiary" />
            </div>
            <p className="font-mono text-xl font-medium">{latestSnapshot ? formatBytes(latestSnapshot.heapTotal) : "—"}</p>
          </div>
          <div className="p-3 bg-bg-primary border border-editor-border rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-text-tertiary">RSS</span>
              <Zap className="w-4 h-4 text-text-tertiary" />
            </div>
            <p className="font-mono text-xl font-medium">{latestSnapshot ? formatBytes(latestSnapshot.rss) : "—"}</p>
          </div>
          <div className="p-3 bg-bg-primary border border-editor-border rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-text-tertiary">Growth</span>
              <TrendingUp className="w-4 h-4 text-text-tertiary" />
            </div>
            <p className={clsx("font-mono text-xl font-medium", memoryGrowth > 0 ? "text-warning" : "text-success")}>
              {memoryGrowth >= 0 ? "+" : ""}{formatBytes(memoryGrowth)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant={isRunning ? "secondary" : "primary"} size="sm" onClick={isRunning ? handleStop : handleStart} disabled={isRunning && snapshots.length === 0}>
            {isRunning ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
            {isRunning ? "Pause" : "Start Experiment"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleSnapshot} disabled={!isRunning}>
            <RefreshCw className="w-4 h-4 mr-1" />
            Take Snapshot
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowObjects(!showObjects)}>
            <Code className="w-4 h-4 mr-1" />
            Objects
          </Button>
        </div>

        {snapshots.length > 0 && (
          <div className="border-t border-editor-border pt-4">
            <h4 className="font-medium text-text-primary mb-3 flex items-center gap-2">
              <BarChart2 className="w-4 h-4" />
              Memory Timeline
            </h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {snapshots.slice().reverse().map((snapshot, idx) => {
                const realIdx = snapshots.length - 1 - idx;
                const isSelected = selectedSnapshot?.id === snapshot.id;
                const prevSnapshot = snapshots[realIdx - 1];
                const delta = prevSnapshot ? snapshot.heapUsed - prevSnapshot.heapUsed : 0;

                return (
                  <Button
                    key={snapshot.id}
                    variant={isSelected ? "primary" : "ghost"}
                    size="sm"
                    className="w-full justify-start px-3 py-2"
                    onClick={() => setSelectedSnapshot(snapshot)}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-text-tertiary w-16">#{realIdx + 1}</span>
                        <div className="flex-1 h-2 bg-bg-tertiary rounded overflow-hidden">
                          <div
                            className="h-full bg-brand-primary transition-all"
                            style={{ width: `${Math.min(100, (snapshot.heapUsed / (snapshot.heapTotal || 1)) * 100)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-mono">{formatBytes(snapshot.heapUsed)}</span>
                        {delta !== 0 && (
                          <span className={clsx("font-mono", delta > 0 ? "text-warning" : "text-success")}>
                            {delta > 0 ? "+" : ""}{formatBytes(delta)}
                          </span>
                        )}
                        {snapshot.gcEvents.length > 0 && (
                          <span className="text-warning flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            GC
                          </span>
                        )}
                      </div>
                    </div>
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        {selectedSnapshot && (
          <div className="border-t border-editor-border pt-4 animate-in slide-down fade-in">
            <h4 className="font-medium text-text-primary mb-3 flex items-center gap-2">
              <Database className="w-4 h-4" />
              Snapshot Details
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-2 bg-bg-primary border border-editor-border rounded">
                <p className="text-text-tertiary">Heap Used</p>
                <p className="font-mono">{formatBytes(selectedSnapshot.heapUsed)}</p>
              </div>
              <div className="p-2 bg-bg-primary border border-editor-border rounded">
                <p className="text-text-tertiary">Heap Total</p>
                <p className="font-mono">{formatBytes(selectedSnapshot.heapTotal)}</p>
              </div>
              <div className="p-2 bg-bg-primary border border-editor-border rounded">
                <p className="text-text-tertiary">External</p>
                <p className="font-mono">{formatBytes(selectedSnapshot.external)}</p>
              </div>
              <div className="p-2 bg-bg-primary border border-editor-border rounded">
                <p className="text-text-tertiary">RSS</p>
                <p className="font-mono">{formatBytes(selectedSnapshot.rss)}</p>
              </div>
              <div className="p-2 bg-bg-primary border border-editor-border rounded">
                <p className="text-text-tertiary">Array Buffers</p>
                <p className="font-mono">{formatBytes(selectedSnapshot.arrayBuffers)}</p>
              </div>
              <div className="p-2 bg-bg-primary border border-editor-border rounded">
                <p className="text-text-tertiary">GC Events</p>
                <p className="font-mono">{selectedSnapshot.gcEvents.length}</p>
              </div>
            </div>

            {selectedSnapshot.gcEvents.length > 0 && (
              <div className="mt-3">
                <h5 className="text-sm font-medium text-text-secondary mb-2">GC Events</h5>
                <div className="space-y-1">
                  {selectedSnapshot.gcEvents.map((gc, i) => (
                    <div key={i} className="p-2 bg-bg-primary border border-editor-border rounded text-xs flex items-center justify-between">
                      <span className="capitalize">{gc.type}</span>
                      <span className="font-mono">{gc.durationMs.toFixed(2)}ms · {formatBytes(gc.freedBytes)} freed</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {experiment.allocatedObjects.length > 0 && showObjects && (
          <div className="border-t border-editor-border pt-4">
            <h4 className="font-medium text-text-primary mb-3 flex items-center gap-2">
              <Code className="w-4 h-4" />
              Allocated Objects
            </h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {experiment.allocatedObjects.slice(0, 20).map((obj) => (
                <div key={obj.id} className="p-3 bg-bg-primary border border-editor-border rounded">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm">{obj.type}</span>
                      <span className="px-2 py-0.5 text-xs bg-bg-tertiary rounded">{obj.count} instances</span>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm">{formatBytes(obj.size)} each</p>
                      <p className="text-xs text-text-tertiary">{formatBytes(obj.retainedSize)} retained</p>
                    </div>
                  </div>
                </div>
              ))}
              {experiment.allocatedObjects.length > 20 && (
                <p className="text-center text-sm text-text-tertiary">... and {experiment.allocatedObjects.length - 20} more</p>
              )}
            </div>
          </div>
        )}

        {experiment.leaks.length > 0 && (
          <div className="border-t border-editor-border pt-4">
            <h4 className="font-medium text-error-text mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-error" />
              Potential Memory Leaks
            </h4>
            <div className="space-y-2">
              {experiment.leaks.map((leak) => (
                <div key={leak.objectId} className="p-3 bg-error-bg/10 border border-error-border/30 rounded">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-error-text">Object {leak.objectId.slice(0, 8)}</p>
                      <p className="text-sm text-text-secondary">Growth rate: {leak.growthRate.toFixed(2)}x per snapshot</p>
                      <p className="text-xs text-text-tertiary">{leak.suspectedCause}</p>
                    </div>
                    {leak.stackTrace && (
                      <Button variant="ghost" size="sm">View Stack</Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {experiment.snapshots.length > 0 && (
          <Button variant="outline" size="sm" className="w-full" onClick={() => {}}>
            <Download className="w-4 h-4 mr-1" />
            Export Data
          </Button>
        )}
      </div>
    </Card>
  );
}

