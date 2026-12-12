import { useState, useCallback } from "react";
import { clsx } from "clsx";
import { Bug, Lightbulb, CheckCircle, XCircle, AlertTriangle, Code, Search, ChevronRight } from "lucide-react";
import { BugDetectiveChallenge, BugInfo } from "./types";
import { useLearning } from "../hooks/useLearning";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { CodeBlock } from "../../mentor/CodeBlock";
import { MarkdownRenderer } from "../../mentor/MarkdownRenderer";

interface BugDetectiveProps {
  challenge: BugDetectiveChallenge;
  onSubmit: (foundBugs: number[]) => void;
  onHint: (level: number) => void;
  className?: string;
}

const SEVERITY_COLORS: Record<string, string> = {
  low: "bg-success-bg text-success-text",
  medium: "bg-warning-bg text-warning-text",
  high: "bg-error-bg text-error-text",
  critical: "bg-error-bg text-error-text",
};

const TYPE_ICONS: Record<string, any> = {
  logic: Bug,
  syntax: Code,
  runtime: AlertTriangle,
  performance: Zap,
  security: Shield,
};

import { Zap, Shield } from "lucide-react";

export function BugDetective({ challenge, onSubmit, onHint, className }: BugDetectiveProps) {
  const [foundBugs, setFoundBugs] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showHints, setShowHints] = useState<Record<number, boolean>>({});
  const [hintLevel, setHintLevel] = useState(0);
  const [result, setResult] = useState<{ score: number; correctFound: number; totalBugs: number } | null>(null);

  const toggleBug = useCallback((line: number) => {
    if (!submitted) {
      setFoundBugs((prev) => ({ ...prev, [line]: !prev[line] }));
    }
  }, [submitted]);

  const handleSubmit = useCallback(() => {
    const bugLines = Object.entries(foundBugs)
      .filter(([_, found]) => found)
      .map(([line]) => parseInt(line, 10));
    setSubmitted(true);
    const res = onSubmit(bugLines);
    setResult(res);
  }, [foundBugs, onSubmit]);

  const handleHint = useCallback((level: number) => {
    setHintLevel(level);
    setShowHints((prev) => ({ ...prev, [level]: true }));
    onHint(level);
  }, [onHint]);

  const reset = useCallback(() => {
    setFoundBugs({});
    setSubmitted(false);
    setShowHints({});
    setHintLevel(0);
    setResult(null);
  }, []);

  const bugLines = challenge.bugs.map((b) => b.line);
  const uniqueBugLines = [...new Set(bugLines)].sort((a, b) => a - b);

  return (
    <Card className={clsx("border-border-primary bg-bg-secondary", className)}>
      <div className="p-4 space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-warning-bg/20 rounded-lg">
              <Bug className="w-5 h-5 text-warning" />
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">{challenge.title}</h3>
              <p className="text-sm text-text-secondary">{challenge.description}</p>
            </div>
          </div>
          <span className={clsx("px-2 py-1 text-xs font-medium rounded-full", DIFFICULTY_COLORS[challenge.difficulty])}>
            {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
          </span>
        </div>

        <div className="prose prose-sm dark:prose-invert max-w-none">
          <MarkdownRenderer content={`**Language:** ${challenge.language}`} />
        </div>

        <div className="relative">
          <CodeBlock
            language={challenge.language}
            code={challenge.buggyCode}
            showLineNumbers={true}
            highlightLines={uniqueBugLines}
            onApply={() => {}}
          />
          <div className="absolute top-3 right-3 flex items-center gap-1">
            {uniqueBugLines.map((line) => (
              <div
                key={line}
                className={clsx(
                  "w-3 h-3 rounded-full transition-colors",
                  foundBugs[line] ? "bg-error animate-pulse" : "bg-bg-tertiary hover:bg-warning"
                )}
                onClick={() => toggleBug(line)}
                title={foundBugs[line] ? "Marked as bug" : "Mark as bug"}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-text-secondary">Found {Object.values(foundBugs).filter(Boolean).length} potential bug(s)</span>
          <span className="w-px h-4 bg-editor-border mx-2" />
          <Button variant="ghost" size="sm" onClick={() => handleHint(hintLevel + 1)} disabled={hintLevel >= challenge.hints.length}>
            <Lightbulb className="w-4 h-4 mr-1" />
            Hint {hintLevel + 1}
          </Button>
        </div>

        {hintLevel > 0 && challenge.hints.slice(0, hintLevel).map((hint, i) => (
          <div key={i} className="p-3 bg-brand-primary/5 border border-brand-primary/20 rounded-lg animate-in slide-down fade-in">
            <div className="flex items-center gap-2 mb-1">
              <Lightbulb className="w-4 h-4 text-brand-primary" />
              <span className="text-sm font-medium text-brand-primary">Hint {i + 1}</span>
            </div>
            <p className="text-sm text-text-secondary ml-6">{hint}</p>
          </div>
        ))}

        {!submitted ? (
          <Button variant="primary" size="sm" className="w-full" onClick={handleSubmit} disabled={Object.values(foundBugs).filter(Boolean).length === 0}>
            <Search className="w-4 h-4 mr-1" />
            Submit Analysis
          </Button>
        ) : (
          <div className="space-y-3">
            <div className={clsx("p-4 rounded-lg", result && result.score === 100 ? "bg-success-bg border border-success-border" : "bg-warning-bg border border-warning-border")}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Analysis Complete</p>
                  <p className="text-sm">Score: {result?.score?.toFixed(0) || 0}% ({result?.correctFound || 0}/{result?.totalBugs || 0} bugs found)</p>
                </div>
                <div className="text-2xl font-bold">{result && result.score === 100 ? "??" : "??"}</div>
              </div>
            </div>

            <div className="space-y-2">
              {challenge.bugs.map((bug, i) => {
                const wasFound = foundBugs[bug.line];
                const isCorrectBug = bugLines.includes(bug.line);

                return (
                  <Card key={i} className={clsx("border-border-primary bg-bg-secondary", wasFound && "border-success-border")}>
                    <div className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={clsx("w-8 h-8 rounded-lg flex items-center justify-center", wasFound ? "bg-success-bg" : "bg-bg-tertiary")}>
                            {wasFound ? (
                              <CheckCircle className="w-4 h-4 text-success" />
                            ) : (
                              <XCircle className="w-4 h-4 text-text-tertiary" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-text-primary">Line {bug.line}</span>
                              <span className={clsx("px-1.5 py-0.5 text-xs font-medium rounded-full", SEVERITY_COLORS[bug.severity])}>
                                {bug.severity}
                              </span>
                              <span className="px-1.5 py-0.5 text-xs font-medium rounded-full bg-bg-tertiary text-text-secondary">
                                {bug.type}
                              </span>
                            </div>
                            <p className="text-sm text-text-secondary">{bug.description}</p>
                          </div>
                        </div>
                        {wasFound && (
                          <div className="text-right">
                            <p className="text-xs text-text-tertiary">Your finding</p>
                            <p className="text-xs font-mono text-brand-primary">{bug.fix}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="p-4 bg-bg-primary border border-editor-border rounded-lg">
              <h4 className="font-medium text-text-primary mb-2">Correct Solution</h4>
              <CodeBlock language={challenge.language} code={challenge.solution} showLineNumbers={true} />
              <p className="text-sm text-text-secondary mt-2">{challenge.explanation}</p>
            </div>

            <Button variant="outline" size="sm" className="w-full" onClick={reset}>
              Try Again
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

