import { useEffect } from "react";
import { BugDetective } from "@features/learning/components/BugDetective";
import { useLearning } from "@features/learning/hooks/useLearning";

export function BugDetectivePage() {
  const { startBugDetectiveMode, activeBugChallenge, submitBugAttempt } = useLearning();

  useEffect(() => {
    startBugDetectiveMode();
  }, [startBugDetectiveMode]);

  if (!activeBugChallenge) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary" />
      </div>
    );
  }

  return (
    <div className="h-full p-6">
      <BugDetective
        challenge={activeBugChallenge}
        onSubmit={(foundBugs) => submitBugAttempt(activeBugChallenge.id, foundBugs, 0)}
        onHint={(level) => {}}
      />
    </div>
  );
}

