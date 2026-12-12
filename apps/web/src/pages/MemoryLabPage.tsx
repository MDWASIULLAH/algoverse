import { useEffect, useState } from "react";
import { MemoryLab } from "@features/learning/components/MemoryLab";
import { useLearning } from "@features/learning/hooks/useLearning";
import { MemoryLabExperiment } from "@features/learning/types";

export function MemoryLabPage() {
  const { startMemoryLabMode, activeMemoryExperiment, startMemoryExperiment, takeMemorySnapshot } = useLearning();
  const [experiment, setExperiment] = useState<MemoryLabExperiment | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    startMemoryLabMode();
    if (activeMemoryExperiment) {
      setExperiment(activeMemoryExperiment);
    }
  }, [startMemoryLabMode, activeMemoryExperiment]);

  const handleStart = () => {
    if (!experiment) return;
    setIsRunning(true);
    // In a real app, this would start the execution worker
  };

  const handleSnapshot = () => {
    if (!experiment) return;
    // In a real app, this would take a memory snapshot
    takeMemorySnapshot(experiment.id, {
      id: `snap-${Date.now()}`,
      timestamp: Date.now(),
      heapUsed: Math.floor(Math.random() * 10000000) + 5000000,
      heapTotal: Math.floor(Math.random() * 20000000) + 10000000,
      external: Math.floor(Math.random() * 1000000),
      rss: Math.floor(Math.random() * 30000000) + 15000000,
      arrayBuffers: Math.floor(Math.random() * 1000000),
      gcEvents: [],
    });
  };

  if (!experiment) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary" />
      </div>
    );
  }

  return (
    <div className="h-full p-6">
      <MemoryLab
        experiment={experiment}
        onStart={handleStart}
        onSnapshot={handleSnapshot}
      />
    </div>
  );
}

