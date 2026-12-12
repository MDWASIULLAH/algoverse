import { useState, useCallback } from "react";
import { clsx } from "clsx";
import { CheckCircle, XCircle, Lightbulb, ChevronRight, Brain, Zap, Target, Trophy } from "lucide-react";
import { PredictionQuestion, PredictionAttempt, PredictionType } from "./types";
import { useLearning } from "../hooks/useLearning";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { CodeBlock } from "../../mentor/CodeBlock";
import { MarkdownRenderer } from "../../mentor/MarkdownRenderer";

interface PredictBeforeExecuteProps {
  question: PredictionQuestion;
  onAnswer: (answer: number) => void;
  onNext: () => void;
  showExplanation: boolean;
  className?: string;
}

const TYPE_ICONS: Record<PredictionType, any> = {
  "next-line": ChevronRight,
  "variable-value": Brain,
  "branch-outcome": Zap,
  "loop-iterations": Target,
  "final-output": CheckCircle,
  "complexity": Trophy,
};

const TYPE_LABELS: Record<PredictionType, string> = {
  "next-line": "Next Line",
  "variable-value": "Variable Value",
  "branch-outcome": "Branch Outcome",
  "loop-iterations": "Loop Iterations",
  "final-output": "Final Output",
  "complexity": "Complexity",
};

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-success-bg text-success-text",
  medium: "bg-warning-bg text-warning-text",
  hard: "bg-error-bg text-error-text",
};

export function PredictBeforeExecute({
  question,
  onAnswer,
  onNext,
  showExplanation,
  className,
}: PredictBeforeExecuteProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ isCorrect: boolean; explanation: string } | null>(null);

  const Icon = TYPE_ICONS[question.type] || Brain;
  const isCorrect = result?.isCorrect;

  const handleSelect = useCallback((index: number) => {
    if (!submitted) {
      setSelectedAnswer(index);
    }
  }, [submitted]);

  const handleSubmit = useCallback(() => {
    if (selectedAnswer !== null && !submitted) {
      setSubmitted(true);
      const res = onAnswer(selectedAnswer);
      setResult(res);
    }
  }, [selectedAnswer, submitted, onAnswer]);

  const handleNext = useCallback(() => {
    setSelectedAnswer(null);
    setSubmitted(false);
    setResult(null);
    onNext();
  }, [onNext]);

  return (
    <Card className={clsx("border-border-primary bg-bg-secondary", className)}>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-lg">
              <Icon className="w-5 h-5 text-brand-primary" />
            </div>
            <div>
              <span className={clsx("px-2 py-0.5 text-xs font-medium rounded-full", DIFFICULTY_COLORS[question.difficulty])}>
                {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
              </span>
              <span className="ml-2 px-2 py-0.5 text-xs font-medium rounded-full bg-bg-tertiary text-text-secondary">
                {TYPE_LABELS[question.type]}
              </span>
            </div>
          </div>
          <span className="text-xs text-text-tertiary">Topic: {question.topic}</span>
        </div>

        <div className="prose prose-sm dark:prose-invert max-w-none">
          <MarkdownRenderer content={question.question} />
        </div>

        <Card className="border-editor-border bg-bg-primary p-4 font-mono text-sm overflow-x-auto">
          {question.context}
        </Card>

        <div className="space-y-2">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const showResult = submitted && (isSelected || index === question.correctAnswer);

            return (
              <Button
                key={index}
                variant={showResult
                  ? index === question.correctAnswer
                    ? "success"
                    : "destructive"
                  : isSelected
                  ? "primary"
                  : "outline"}
                size="sm"
                className="w-full justify-start text-left px-4 py-3"
                onClick={() => handleSelect(index)}
                disabled={submitted}
              >
                <span className="flex-1">{option}</span>
                {showResult && index === question.correctAnswer && (
                  <CheckCircle className="w-4 h-4 text-success" />
                )}
                {showResult && isSelected && index !== question.correctAnswer && (
                  <XCircle className="w-4 h-4 text-error" />
                )}
              </Button>
            );
          })}
        </div>

        {submitted && (
          <div className={clsx("p-4 rounded-lg", isCorrect ? "bg-success-bg border border-success-border" : "bg-error-bg border border-error-border")}>
            <div className="flex items-start gap-3">
              <div className={clsx("flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center", isCorrect ? "bg-success text-success-foreground" : "bg-error text-error-foreground")}>
                {isCorrect ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              </div>
              <div className="flex-1">
                <p className="font-medium">{isCorrect ? "Correct!" : "Incorrect"}</p>
                <p className="text-sm mt-1">{result?.explanation || question.explanation}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-editor-border">
          <div className="flex items-center gap-2 text-sm text-text-tertiary">
            <span>Question ID: {question.id.slice(0, 8)}</span>
          </div>
          <div className="flex items-center gap-2">
            {submitted && (
              <Button variant="outline" size="sm" onClick={handleNext}>
                Next Question
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            )}
            {!submitted && selectedAnswer !== null && (
              <Button variant="primary" size="sm" onClick={handleSubmit}>
                Submit Answer
              </Button>
            )}
            {!submitted && selectedAnswer === null && (
              <Button variant="primary" size="sm" disabled>
                Select an option
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

