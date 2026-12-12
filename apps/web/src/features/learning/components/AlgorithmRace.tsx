import { useState, useCallback, useMemo } from "react";
import { clsx } from "clsx";
import { Play, CheckCircle, Clock, Database, Zap, BarChart, TrendingUp, Trophy, Code, RefreshCw } from "lucide-react";
import { AlgorithmRaceComparison, AlgorithmRaceEntry, AlgorithmRaceResult } from "./types";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { CodeBlock } from "../../mentor/CodeBlock";

interface AlgorithmRaceProps {
  comparison: AlgorithmRaceComparison;
  onRun: (entryId: string) => void;
  className?: string;
}

const formatRuntime = (ms: number) => ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
const formatMemory = (kb: number) => kb < 1024 ? `${kb}KB` : `${(kb / 1024).toFixed(1)}MB`;

export function AlgorithmRace({ comparison, onRun, className }: AlgorithmRaceProps) {
  const [runningEntries, setRunningEntries] = useState<Set<string>>(new Set());
  const [completedEntries, setCompletedEntries] = useState<Record<string, AlgorithmRaceResult>>({});

  const handleRun = useCallback((entryId: string) => {
    setRunningEntries((prev) => new Set(prev).add(entryId));
    onRun(entryId);
  }, [onRun]);

  const handleResult = useCallback((entryId: string, result: AlgorithmRaceResult) => {
    setRunningEntries((prev) => {
      const next = new Set(prev);
      next.delete(entryId);
      return next;
    });
    setCompletedEntries((prev) => ({ ...prev, [entryId]: result }));
  }, []);

  const winner = useMemo(() => {
    if (comparison.winner) {
      return comparison.entries.find((e) => e.id === comparison.winner);
    }
    const results = Object.values(completedEntries);
    if (results.length === 0) return null;
    return comparison.entries.find((e) => e.id === results.reduce((best, curr) => curr.runtimeMs < best.runtimeMs ? curr : best).entryId);
  }, [comparison.winner, comparison.entries, completedEntries]);

  const sortedEntries = useMemo(() => {
    return [...comparison.entries].sort((a, b) => {
      const aResult = completedEntries[a.id];
      const bResult = completedEntries[b.id];
      if (aResult && bResult) return aResult.runtimeMs - bResult.runtimeMs;
      if (aResult) return -1;
      if (bResult) return 1;
      return 0;
    });
  }, [comparison.entries, completedEntries]);

  return (
    <Card className={clsx("border-border-primary bg-bg-secondary", className)}>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-lg">
              <Zap className="w-5 h-5 text-brand-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">Algorithm Race</h3>
              <p className="text-sm text-text-secondary">Compare algorithm performance side by side</p>
            </div>
          </div>
          {comparison.winner && (
            <div className="flex items-center gap-2 px-3 py-1 bg-success-bg/20 border border-success-border rounded-lg">
              <Trophy className="w-4 h-4 text-success" />
              <span className="text-sm font-medium text-success">Winner: {winner?.name}</span>
            </div>
          )}
        </div>

        <div className="space-y-3">
          {sortedEntries.map((entry) => {
            const result = completedEntries[entry.id];
            const isRunning = runningEntries.has(entry.id);
            const isWinner = winner?.id === entry.id;

            return (
              <Card key={entry.id} className={clsx("border-border-primary bg-bg-secondary", isWinner && "border-success-border/50 bg-success-bg/5")}>
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-text-primary">{entry.name}</span>
                        {isWinner && <Trophy className="w-4 h-4 text-success" />}
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-bg-tertiary text-text-secondary">
                          {entry.timeComplexity}
                        </span>
                        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-bg-tertiary text-text-secondary">
                          {entry.spaceComplexity}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary">{entry.description}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {result ? (
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1 text-success">
                            <CheckCircle className="w-3 h-3" />
                            <span>Done</span>
                          </div>
                        </div>
                      ) : isRunning ? (
                        <div className="flex items-center gap-2 text-brand-primary">
                          <Zap className="w-4 h-4 animate-spin" />
                          <span>Running...</span>
                        </div>
                      ) : (
                        <Button variant="primary" size="sm" onClick={() => handleRun(entry.id)}>
                          <Play className="w-4 h-4 mr-1" />
                          Run
                        </Button>
                      )}
                    </div>
                  </div>

                  <CodeBlock
                    language={entry.language}
                    code={entry.code}
                    showLineNumbers={true}
                    description={`${entry.timeComplexity} time · ${entry.spaceComplexity} space`}
                  />

                  {result && (
                    <div className={clsx("grid grid-cols-3 gap-4 p-3 rounded-lg", isWinner ? "bg-success-bg/10 border border-success-border/30" : "bg-bg-primary border border-editor-border")}>
                      <div className="text-center">
                        <Clock className="w-5 h-5 mx-auto mb-1 text-text-secondary" />
                        <p className="text-xs text-text-tertiary">Runtime</p>
                        <p className="font-mono text-lg font-medium">{formatRuntime(result.runtimeMs)}</p>
                      </div>
                      <div className="text-center">
                        <Database className="w-5 h-5 mx-auto mb-1 text-text-secondary" />
                        <p className="text-xs text-text-tertiary">Memory</p>
                        <p className="font-mono text-lg font-medium">{formatMemory(result.memoryKb)}</p>
                      </div>
                      <div className="text-center">
                        <TrendingUp className="w-5 h-5 mx-auto mb-1 text-text-secondary" />
                        <p className="text-xs text-text-tertiary">Correct</p>
                        <p className="font-mono text-lg font-medium">{result.correct ? "?" : "?"}</p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {comparison.analysis && (
          <div className="p-4 bg-brand-primary/5 border border-brand-primary/20 rounded-lg">
            <h4 className="font-medium text-brand-primary mb-2 flex items-center gap-1">
              <BarChart className="w-4 h-4" />
              Analysis
            </h4>
            <p className="text-sm text-text-secondary">{comparison.analysis}</p>
          </div>
        )}

        {Object.keys(completedEntries).length === comparison.entries.length && comparison.winner && (
          <Button variant="outline" size="sm" className="w-full" onClick={() => {}}>
            <RefreshCw className="w-4 h-4 mr-1" />
            Run Again
          </Button>
        )}
      </div>
    </Card>
  );
}

