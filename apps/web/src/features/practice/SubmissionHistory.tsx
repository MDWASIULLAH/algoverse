import { clsx } from "clsx";
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Code, 
  Copy, 
  Eye,
  ChevronRight,
  Download,
  ExternalLink,
  Trash2
} from "lucide-react";
import { SubmissionHistoryItem, SubmissionStatus } from "./types";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { ScrollArea } from "@components/ui/ScrollArea";
import { CodeBlock } from "../mentor/CodeBlock";

interface SubmissionHistoryProps {
  submissions: SubmissionHistoryItem[];
  onSubmissionSelect: (submission: SubmissionHistoryItem) => void;
  className?: string;
}

const STATUS_CONFIG: Record<SubmissionStatus, { icon: any; color: string; bg: string; label: string }> = {
  pending: { icon: Clock, color: "text-text-tertiary", bg: "bg-bg-tertiary", label: "Pending" },
  running: { icon: Clock, color: "text-brand-primary", bg: "bg-brand-primary/10", label: "Running" },
  accepted: { icon: CheckCircle, color: "text-success", bg: "bg-success-bg", label: "Accepted" },
  "wrong-answer": { icon: XCircle, color: "text-error", bg: "bg-error-bg", label: "Wrong Answer" },
  "compile-error": { icon: AlertCircle, color: "text-error", bg: "bg-error-bg", label: "Compile Error" },
  "runtime-error": { icon: AlertCircle, color: "text-error", bg: "bg-error-bg", label: "Runtime Error" },
  "time-limit-exceeded": { icon: Clock, color: "text-warning", bg: "bg-warning-bg", label: "TLE" },
  "memory-limit-exceeded": { icon: AlertCircle, color: "text-warning", bg: "bg-warning-bg", label: "MLE" },
  "output-limit-exceeded": { icon: AlertCircle, color: "text-warning", bg: "bg-warning-bg", label: "OLE" },
  "internal-error": { icon: AlertCircle, color: "text-error", bg: "bg-error-bg", label: "Internal Error" },
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatRuntime = (ms: number) => ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
const formatMemory = (kb: number) => kb < 1024 ? `${kb}KB` : `${(kb / 1024).toFixed(1)}MB`;

export function SubmissionHistory({ submissions, onSubmissionSelect, className }: SubmissionHistoryProps) {
  if (submissions.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-text-tertiary">
        <div className="text-center">
          <Code className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-lg">No submissions yet</p>
          <p className="text-sm mt-1">Your submission history will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className={clsx("flex-1 overflow-y-auto", className)}>
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between px-2 pb-2 border-b border-editor-border">
          <h3 className="font-semibold text-text-primary">Submission History</h3>
          <span className="text-sm text-text-tertiary">{submissions.length} submissions</span>
        </div>

        {submissions.map((submission, index) => {
          const config = STATUS_CONFIG[submission.status];
          const Icon = config.icon;
          const isRecent = index < 3;

          return (
            <Card
              key={submission.id}
              className={clsx(
                "border-border-primary bg-bg-secondary transition-all hover:shadow-md",
                isRecent && "border-brand-primary/20"
              )}
              onClick={() => onSubmissionSelect(submission)}
            >
              <div className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={clsx("flex items-center justify-center w-7 h-7 rounded-lg", config.bg)}>
                        <Icon className={clsx("w-4 h-4", config.color)} />
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-text-primary truncate">{submission.problemTitle || "Problem"}</span>
                        <span className={clsx("px-2 py-0.5 text-xs font-medium rounded-full", config.bg, config.color)}>
                          {config.label}
                        </span>
                        {submission.score === 100 && (
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-success-bg text-success-text">
                            100%
                          </span>
                        )}
                        {submission.score > 0 && submission.score < 100 && (
                          <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-warning-bg text-warning-text">
                            {submission.score}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-text-tertiary mt-1">
                      <span className="flex items-center gap-1">
                        <Code className="w-3 h-3" />
                        {submission.language}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatRuntime(submission.runtimeMs)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatMemory(submission.memoryKb)}
                      </span>
                      <span>{formatDate(submission.submittedAt)}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button variant="ghost" size="sm" className="p-1" title="View Code">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="p-1" title="Copy Code">
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="p-1" title="Download">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-editor-border">
                  <CodeBlock 
                    language="text" 
                    code={submission.codePreview} 
                    showLineNumbers={false} 
                    description={`${submission.language} · ${submission.codePreview.length} chars`}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </ScrollArea>
  );
}