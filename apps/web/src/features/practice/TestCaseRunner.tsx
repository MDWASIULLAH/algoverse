import { useState, useMemo } from "react";
import { clsx } from "clsx";
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Database, 
  Zap, 
  Search,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Copy,
  Eye,
  ExternalLink,
  Filter,
  X
} from "lucide-react";
import { Problem, TestResult, TestCaseStatus } from "./types";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { ScrollArea } from "@components/ui/ScrollArea";
import { CodeBlock } from "../mentor/CodeBlock";

interface TestCaseRunnerProps {
  problem: Problem;
  code: string;
  language: string;
  onRun: () => void;
  onSubmit: () => void;
  isRunning: boolean;
  testResults: TestResult[];
  className?: string;
}

const STATUS_CONFIG: Record<TestCaseStatus, { icon: any; color: string; bg: string; label: string }> = {
  passed: { icon: CheckCircle, color: "text-success", bg: "bg-success-bg", label: "Passed" },
  failed: { icon: XCircle, color: "text-error", bg: "bg-error-bg", label: "Failed" },
  error: { icon: AlertCircle, color: "text-error", bg: "bg-error-bg", label: "Error" },
  timeout: { icon: Clock, color: "text-warning", bg: "bg-warning-bg", label: "Timeout" },
  "memory-limit": { icon: Database, color: "text-warning", bg: "bg-warning-bg", label: "Memory Limit" },
  "output-limit": { icon: Zap, color: "text-warning", bg: "bg-warning-bg", label: "Output Limit" },
  "compile-error": { icon: AlertCircle, color: "text-error", bg: "bg-error-bg", label: "Compile Error" },
  "runtime-error": { icon: AlertCircle, color: "text-error", bg: "bg-error-bg", label: "Runtime Error" },
};

export function TestCaseRunner({ 
  problem, 
  code, 
  language, 
  onRun, 
  onSubmit, 
  isRunning, 
  testResults, 
  className 
}: TestCaseRunnerProps) {
  const [filter, setFilter] = useState<"all" | "passed" | "failed" | "error">("all");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState("");
  const [expandedTests, setExpandedTests] = useState<Record<string, boolean>>({});

  const filteredResults = useMemo(() => {
    if (filter === "all") return testResults;
    if (filter === "passed") return testResults.filter((r) => r.status === "passed");
    if (filter === "failed") return testResults.filter((r) => r.status === "failed");
    return testResults.filter((r) => r.status === "error" || r.status === "compile-error" || r.status === "runtime-error");
  }, [testResults, filter]);

  const passedCount = testResults.filter((r) => r.status === "passed").length;
  const totalCount = testResults.length;
  const allPassed = totalCount > 0 && passedCount === totalCount;

  const formatRuntime = (ms: number) => ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
  const formatMemory = (kb: number) => kb < 1024 ? `${kb}KB` : `${(kb / 1024).toFixed(1)}MB`;

  if (testResults.length === 0 && !isRunning) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-text-tertiary">
        <div className="text-center">
          <Zap className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No test results yet</p>
          <p className="text-sm mt-1">Click Run to execute sample tests</p>
        </div>
      </div>
    );
  }

  return (
    <div className={clsx("flex h-full flex-col", className)}>
      <div className="flex h-12 items-center justify-between px-4 border-b border-editor-border bg-bg-secondary">
        <div className="flex items-center gap-4">
          <div className={clsx("flex items-center gap-2 px-3 py-1 rounded-lg", allPassed ? "bg-success-bg" : "bg-error-bg")}>
            {allPassed ? (
              <CheckCircle className="w-5 h-5 text-success" />
            ) : testResults.length > 0 ? (
              <XCircle className="w-5 h-5 text-error" />
            ) : (
              <Clock className="w-5 h-5 animate-spin text-brand-primary" />
            )}
            <span className={clsx("text-sm font-medium", allPassed ? "text-success" : "text-error")}>
              {isRunning ? "Running..." : allPassed ? "All Tests Passed" : `${passedCount}/${totalCount} Passed`}
            </span>
          </div>
          
          <div className="flex items-center gap-1 border border-editor-border rounded-lg bg-bg-primary px-2">
            {["all", "passed", "failed", "error"].map((f) => (
              <Button
                key={f}
                variant={filter === f ? "primary" : "ghost"}
                size="sm"
                className="px-2 py-1 text-xs"
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-bg-tertiary">
                  {testResults.filter((r) => 
                    f === "all" ? true : 
                    f === "passed" ? r.status === "passed" :
                    f === "failed" ? r.status === "failed" :
                    r.status === "error" || r.status === "compile-error" || r.status === "runtime-error"
                  ).length}
                </span>
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onRun} disabled={isRunning}>
            <RefreshCw className={clsx("w-4 h-4 mr-1", isRunning && "animate-spin")} />
            Run Tests
          </Button>
          <Button variant="primary" size="sm" onClick={onSubmit} disabled={isRunning}>
            <Zap className="w-4 h-4 mr-1" />
            Submit
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isRunning && (
          <Card className="border-brand-primary/30 bg-brand-primary/5 animate-pulse">
            <div className="p-4 flex items-center justify-center gap-3">
              <Clock className="w-6 h-6 animate-spin text-brand-primary" />
              <span className="text-text-secondary">Running tests...</span>
            </div>
          </Card>
        )}

        {filteredResults.map((result, index) => {
          const config = STATUS_CONFIG[result.status];
          const Icon = config.icon;
          const isExpanded = expandedTests[result.testCaseId];

          return (
            <Card 
              key={result.testCaseId} 
              className={clsx("border-border-primary bg-bg-secondary transition-all", isExpanded && "border-brand-primary/30")}
            >
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={clsx("flex items-center justify-center w-8 h-8 rounded-lg", config.bg)}>
                      <Icon className={clsx("w-4 h-4", config.color)} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-text-primary">{result.name}</span>
                        <span className={clsx("px-2 py-0.5 text-xs font-medium rounded-full", config.bg, config.color)}>
                          {config.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-text-tertiary mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatRuntime(result.runtimeMs)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Database className="w-3 h-3" />
                          {formatMemory(result.memoryKb)}
                        </span>
                        {result.status === "passed" && (
                          <span className="flex items-center gap-1 text-success">
                            <CheckCircle className="w-3 h-3" />
                            Correct
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpandedTests((prev) => ({ ...prev, [result.testCaseId]: !isExpanded }))}
                      className="p-1"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                    {result.status !== "passed" && (
                      <Button variant="ghost" size="sm" className="p-1" title="View Failed Test">
                        <Eye className="w-4 h-4 text-error" />
                      </Button>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-3 space-y-3 pt-3 border-t border-editor-border animate-in slide-down fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <span className="text-xs text-text-tertiary">Input</span>
                        <CodeBlock language="text" code={typeof result.input === "string" ? result.input : JSON.stringify(result.input, null, 2)} showLineNumbers={false} />
                      </div>
                      <div>
                        <span className="text-xs text-text-tertiary">Expected Output</span>
                        <CodeBlock language="text" code={typeof result.expectedOutput === "string" ? result.expectedOutput : JSON.stringify(result.expectedOutput, null, 2)} showLineNumbers={false} />
                      </div>
                      <div>
                        <span className="text-xs text-text-tertiary">Actual Output</span>
                        <CodeBlock language="text" code={typeof result.actualOutput === "string" ? result.actualOutput : JSON.stringify(result.actualOutput, null, 2)} showLineNumbers={false} />
                      </div>
                      <div>
                        <span className="text-xs text-text-tertiary">Status Details</span>
                        <CodeBlock language="json" code={JSON.stringify({
                          status: result.status,
                          runtimeMs: result.runtimeMs,
                          memoryKb: result.memoryKb,
                          errorMessage: result.errorMessage,
                        }, null, 2)} showLineNumbers={false} />
                      </div>
                    </div>

                    {result.errorMessage && (
                      <div className="p-3 bg-error-bg border border-error-border rounded text-error-text text-sm">
                        <strong>Error:</strong> {result.errorMessage}
                        {result.stackTrace && (
                          <pre className="mt-2 text-xs overflow-x-auto">{result.stackTrace}</pre>
                        )}
                      </div>
                    )}

                    {result.stackTrace && !result.errorMessage && (
                      <details className="group">
                        <summary className="cursor-pointer text-sm text-text-secondary flex items-center gap-1">
                          <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                          Stack Trace
                        </summary>
                        <pre className="mt-2 p-3 bg-bg-primary border border-editor-border rounded text-xs overflow-x-auto text-text-tertiary">
                          {result.stackTrace}
                        </pre>
                      </details>
                    )}
                  </div>
                )}
              </div>
            </Card>
          );
        })}

        {filteredResults.length === 0 && testResults.length > 0 && (
          <div className="text-center py-8 text-text-tertiary">
            <Filter className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No tests match the current filter</p>
          </div>
        )}
      </div>
    </div>
  );
}