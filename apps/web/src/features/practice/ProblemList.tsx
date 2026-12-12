import { clsx } from "clsx";
import { 
  CheckCircle, 
  Clock, 
  Zap, 
  BookOpen, 
  Flag,
  TrendingUp,
  Code,
  AlertCircle,
  XCircle
} from "lucide-react";
import { Problem } from "./types";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { ScrollArea } from "@components/ui/ScrollArea";

interface ProblemListProps {
  problems: Problem[];
  selectedProblem: Problem | null;
  onProblemSelect: (problem: Problem) => void;
  className?: string;
}

const STATUS_ICONS: Record<string, any> = {
  unsolved: Code,
  attempted: AlertCircle,
  solved: CheckCircle,
  mastered: Flag,
};

const STATUS_COLORS: Record<string, string> = {
  unsolved: "text-text-tertiary",
  attempted: "text-warning",
  solved: "text-success",
  mastered: "text-brand-primary",
};

export function ProblemList({ problems, selectedProblem, onProblemSelect, className }: ProblemListProps) {
  return (
    <ScrollArea className={clsx("flex-1 overflow-y-auto", className)}>
      <div className="p-3 space-y-2">
        {problems.map((problem) => (
          <ProblemCard
            key={problem.id}
            problem={problem}
            isSelected={selectedProblem?.id === problem.id}
            onClick={() => onProblemSelect(problem)}
          />
        ))}
      </div>
    </ScrollArea>
  );
}

interface ProblemCardProps {
  problem: Problem;
  isSelected: boolean;
  onClick: () => void;
}

function ProblemCard({ problem, isSelected, onClick }: ProblemCardProps) {
  const StatusIcon = STATUS_ICONS[problem.status] || Code;
  const statusColor = STATUS_COLORS[problem.status] || "text-text-tertiary";

  const acceptanceColor = problem.stats.acceptanceRate >= 50 
    ? "text-success" 
    : problem.stats.acceptanceRate >= 30 
      ? "text-warning" 
      : "text-error";

  return (
    <Card
      className={clsx(
        "border-border-primary bg-bg-secondary cursor-pointer transition-all duration-150",
        "hover:border-brand-primary/30 hover:shadow-md",
        isSelected && "border-brand-primary bg-brand-primary/5 shadow-lg",
        "group"
      )}
      onClick={onClick}
    >
      <div className="p-3 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className={clsx(
                "font-semibold text-text-primary truncate",
                isSelected && "text-brand-primary"
              )}>
                {problem.title}
              </h4>
              <StatusIcon className={clsx("w-4 h-4 flex-shrink-0", statusColor)} />
            </div>
            <p className="text-sm text-text-secondary line-clamp-2">{problem.description.slice(0, 120)}...</p>
          </div>
          <div className={clsx(
            "px-2 py-1 text-xs font-medium rounded-full flex-shrink-0",
            problem.difficulty === "easy" && "bg-success-bg text-success-text",
            problem.difficulty === "medium" && "bg-warning-bg text-warning-text",
            problem.difficulty === "hard" && "bg-error-bg text-error-text",
            problem.difficulty === "expert" && "bg-brand-primary/20 text-brand-primary"
          )}>
            {problem.difficulty}
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {problem.topics.slice(0, 3).map((topic) => (
            <span key={topic} className="px-2 py-0.5 text-xs bg-bg-tertiary text-text-tertiary rounded">
              {topic}
            </span>
          ))}
          {problem.topics.length > 3 && (
            <span className="px-2 py-0.5 text-xs bg-bg-tertiary text-text-tertiary rounded">
              +{problem.topics.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-editor-border">
          <div className="flex items-center gap-4 text-xs text-text-tertiary">
            <span className="flex items-center gap-1" title="Acceptance Rate">
              <TrendingUp className="w-3 h-3" />
              <span className={acceptanceColor}>{problem.stats.acceptanceRate.toFixed(1)}%</span>
            </span>
            <span className="flex items-center gap-1" title="Total Submissions">
              <Code className="w-3 h-3" />
              {problem.stats.totalSubmissions.toLocaleString()}
            </span>
            <span className="flex items-center gap-1" title="Average Time">
              <Clock className="w-3 h-3" />
              {problem.stats.averageTimeMs}ms
            </span>
            <span className="flex items-center gap-1" title="Average Memory">
              <Zap className="w-3 h-3" />
              {Math.round(problem.stats.averageMemoryKb / 1024)}MB
            </span>
          </div>
          
          {problem.status === "solved" && (
            <BookOpen className="w-4 h-4 text-success" title="Solved" />
          )}
          {problem.status === "mastered" && (
            <Flag className="w-4 h-4 text-brand-primary" title="Mastered" />
          )}
        </div>
      </div>
    </Card>
  );
}