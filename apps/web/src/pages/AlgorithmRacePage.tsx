import { useEffect, useState } from "react";
import { AlgorithmRace } from "@features/learning/components/AlgorithmRace";
import { useLearning } from "@features/learning/hooks/useLearning";
import { AlgorithmRaceComparison } from "@features/learning/types";

export function AlgorithmRacePage() {
  const { startAlgorithmRaceMode, activeRace, setActiveRace, runAlgorithmRace, finalizeAlgorithmRace } = useLearning();
  const [race, setRace] = useState<AlgorithmRaceComparison | null>(null);

  useEffect(() => {
    startAlgorithmRaceMode("sorting-comparison");
    if (activeRace) {
      setRace(activeRace);
    }
  }, [startAlgorithmRaceMode, activeRace]);

  const handleRun = async (entryId: string) => {
    if (!race) return;
    const result = await runAlgorithmRace(race.problemId, entryId);
    // Update race with result
    setRace((prev) => prev ? { ...prev, results: [...prev.results, result] } : null);
  };

  const handleFinalize = () => {
    if (race) {
      finalizeAlgorithmRace(race.problemId);
    }
  };

  if (!race) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary" />
      </div>
    );
  }

  return (
    <div className="h-full p-6">
      <AlgorithmRace comparison={race} onRun={handleRun} />
    </div>
  );
}

