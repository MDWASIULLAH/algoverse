import { useCallback, useState, useEffect } from "react";
import { LearningMode, PredictionQuestion, PredictionAttempt, BugDetectiveChallenge, BugDetectiveAttempt, AlgorithmRaceComparison, AlgorithmRaceResult, MemoryLabExperiment, MemoryLabSnapshot, LearningProgress, LearningSession, MasteryTopic } from "./types";
import { useLearningStore, useLearningActions } from "../stores/learningStore";

export function useLearning() {
  const {
    currentMode,
    activePrediction,
    predictionHistory,
    activeBugChallenge,
    bugAttempts,
    activeRace,
    raceHistory,
    activeMemoryExperiment,
    memoryExperiments,
    progress,
    sessions,
    mastery,
    isLoading,
    error,
  } = useLearningStore();

  const {
    setMode,
    setActivePrediction,
    addPredictionAttempt,
    setActiveBugChallenge,
    addBugAttempt,
    setActiveRace,
    addRaceResult,
    finalizeRace,
    setActiveMemoryExperiment,
    addMemoryExperiment,
    addMemorySnapshot,
    addProgress,
    updateMastery,
    addSession,
    endSession,
    setLoading,
    setError,
    getPredictionsForTopic,
    getBugChallengesForTopic,
    getMasteryForTopic,
  } = useLearningActions();

  const startPredictionMode = useCallback((topic?: string) => {
    setMode("predict");
    const predictions = topic ? getPredictionsForTopic(topic) : [];
    if (predictions.length > 0) {
      setActivePrediction(predictions[Math.floor(Math.random() * predictions.length)]);
    }
  }, [setMode, setActivePrediction, getPredictionsForTopic]);

  const answerPrediction = useCallback((questionId: string, answer: number, timeTakenMs: number) => {
    const question = activePrediction;
    if (!question || question.id !== questionId) return;

    const isCorrect = answer === question.correctAnswer;
    const attempt: PredictionAttempt = {
      questionId,
      userAnswer: answer,
      isCorrect,
      timeTakenMs,
      timestamp: new Date(),
    };

    addPredictionAttempt(attempt);
    updateMastery(question.topic, isCorrect);

    const predictions = getPredictionsForTopic(question.topic);
    const nextIndex = (predictions.findIndex((p) => p.id === questionId) + 1) % predictions.length;
    if (predictions.length > 0) {
      setActivePrediction(predictions[nextIndex]);
    }

    return { isCorrect, explanation: question.explanation };
  }, [activePrediction, addPredictionAttempt, updateMastery, getPredictionsForTopic, setActivePrediction]);

  const startBugDetectiveMode = useCallback((topic?: string) => {
    setMode("bug-detective");
    const challenges = topic ? getBugChallengesForTopic(topic) : [];
    if (challenges.length > 0) {
      setActiveBugChallenge(challenges[Math.floor(Math.random() * challenges.length)]);
    }
  }, [setMode, setActiveBugChallenge, getBugChallengesForTopic]);

  const submitBugAttempt = useCallback((challengeId: string, foundBugs: number[], timeTakenMs: number) => {
    const challenge = activeBugChallenge;
    if (!challenge || challenge.id !== challengeId) return;

    const totalBugs = challenge.bugs.length;
    const correctFound = foundBugs.filter((idx) => idx >= 0 && idx < totalBugs).length;
    const score = totalBugs > 0 ? (correctFound / totalBugs) * 100 : 0;

    const attempt: BugDetectiveAttempt = {
      challengeId,
      foundBugs,
      timeTakenMs,
      score,
      timestamp: new Date(),
    };

    addBugAttempt(attempt);
    updateMastery(challenge.topic, score > 70);

    return { score, correctFound, totalBugs };
  }, [activeBugChallenge, addBugAttempt, updateMastery]);

  const startAlgorithmRaceMode = useCallback((problemId: string) => {
    setMode("algorithm-race");
    // In a real app, fetch race config for problemId
    // For now, use sample data
  }, [setMode]);

  const runAlgorithmRace = useCallback(async (raceId: string, entryId: string): Promise<AlgorithmRaceResult> => {
    // Simulate running the algorithm
    await new Promise((r) => setTimeout(r, 500 + Math.random() * 1000));

    const result: AlgorithmRaceResult = {
      entryId,
      inputSize: 1000,
      runtimeMs: Math.floor(10 + Math.random() * 100),
      memoryKb: Math.floor(1000 + Math.random() * 5000),
      correct: Math.random() > 0.1,
      output: "sorted array",
    };

    addRaceResult(raceId, result);
    return result;
  }, [addRaceResult]);

  const finalizeAlgorithmRace = useCallback((raceId: string) => {
    const race = activeRace;
    if (!race || race.problemId !== raceId) return;

    const winner = race.results.reduce((best, current) =>
      current.runtimeMs < best.runtimeMs ? current : best
    ).entryId;

    const analysis = `Winner: ${race.entries.find((e) => e.id === winner)?.name}. ` +
      `Key insight: ${race.entries.find((e) => e.id === winner)?.description}`;

    finalizeRace(raceId, winner, analysis);
  }, [activeRace, finalizeRace]);

  const startMemoryLabMode = useCallback(() => {
    setMode("memory-lab");
  }, [setMode]);

  const startMemoryExperiment = useCallback((name: string, code: string, language: string) => {
    const experiment: MemoryLabExperiment = {
      id: `mem-${Date.now()}`,
      name,
      code,
      language,
      snapshots: [],
      allocatedObjects: [],
      leaks: [],
    };

    addMemoryExperiment(experiment);
    setActiveMemoryExperiment(experiment);
    return experiment;
  }, [addMemoryExperiment, setActiveMemoryExperiment]);

  const takeMemorySnapshot = useCallback((experimentId: string, snapshot: Omit<MemoryLabSnapshot, "id">) => {
    const fullSnapshot: MemoryLabSnapshot = {
      ...snapshot,
      id: `snap-${Date.now()}`,
    };
    addMemorySnapshot(experimentId, fullSnapshot);
  }, [addMemorySnapshot]);

  const recordProgress = useCallback((topic: string, correct: boolean) => {
    updateMastery(topic, correct);
  }, [updateMastery]);

  const startSession = useCallback((mode: LearningMode) => {
    const session: LearningSession = {
      id: `session-${Date.now()}`,
      mode,
      startTime: new Date(),
      questionsAttempted: 0,
      correctAnswers: 0,
      score: 0,
      metadata: {},
    };
    addSession(session);
    return session.id;
  }, [addSession]);

  const updateSession = useCallback((sessionId: string, updates: Partial<LearningSession>) => {
    // Would update session in store
  }, []);

  const endLearningSession = useCallback((sessionId: string) => {
    endSession(sessionId);
  }, [endSession]);

  const getTopicMastery = useCallback((topic: string): MasteryTopic | undefined => {
    return getMasteryForTopic(topic);
  }, [getMasteryForTopic]);

  const getOverallStats = useCallback(() => {
    const totalQuestions = predictionHistory.length + bugAttempts.length;
    const correctPredictions = predictionHistory.filter((a) => a.isCorrect).length;
    const avgBugScore = bugAttempts.length > 0
      ? bugAttempts.reduce((sum, a) => sum + a.score, 0) / bugAttempts.length
      : 0;

    return {
      totalQuestions,
      correctPredictions,
      predictionAccuracy: totalQuestions > 0 ? (correctPredictions / totalQuestions) * 100 : 0,
      avgBugScore,
      racesCompleted: raceHistory.length,
      memoryExperiments: memoryExperiments.length,
      masteredTopics: mastery.filter((m) => m.level >= 3).length,
      totalXp: mastery.reduce((sum, m) => sum + m.xp, 0),
    };
  }, [predictionHistory, bugAttempts, raceHistory, memoryExperiments, mastery]);

  return {
    currentMode,
    activePrediction,
    predictionHistory,
    activeBugChallenge,
    bugAttempts,
    activeRace,
    raceHistory,
    activeMemoryExperiment,
    memoryExperiments,
    progress,
    sessions,
    mastery,
    isLoading,
    error,
    startPredictionMode,
    answerPrediction,
    startBugDetectiveMode,
    submitBugAttempt,
    startAlgorithmRaceMode,
    runAlgorithmRace,
    finalizeAlgorithmRace,
    startMemoryLabMode,
    startMemoryExperiment,
    takeMemorySnapshot,
    recordProgress,
    startSession,
    endLearningSession,
    getTopicMastery,
    getOverallStats,
  };
}

export function usePredictions(topic?: string) {
  const { getPredictionsForTopic } = useLearningActions();
  return topic ? getPredictionsForTopic(topic) : [];
}

export function useBugChallenges(topic?: string) {
  const { getBugChallengesForTopic } = useLearningActions();
  return topic ? getBugChallengesForTopic(topic) : [];
}

export function useMastery(topic?: string) {
  const mastery = useLearningStore((state) => state.mastery);
  const { getMasteryForTopic } = useLearningActions();

  if (topic) return getMasteryForTopic(topic);
  return mastery;
}

