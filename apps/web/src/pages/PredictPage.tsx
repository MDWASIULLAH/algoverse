import { useEffect } from "react";
import { PredictBeforeExecute } from "@features/learning/components/PredictBeforeExecute";
import { useLearning } from "@features/learning/hooks/useLearning";

export function PredictPage() {
  const { startPredictionMode, activePrediction, answerPrediction } = useLearning();

  useEffect(() => {
    startPredictionMode();
  }, [startPredictionMode]);

  if (!activePrediction) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary" />
      </div>
    );
  }

  return (
    <div className="h-full p-6">
      <PredictBeforeExecute
        question={activePrediction}
        onAnswer={(answer) => answerPrediction(activePrediction.id, answer, 0)}
        onNext={() => {}}
        showExplanation={false}
      />
    </div>
  );
}

