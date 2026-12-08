import { useCallback, useEffect, useState } from 'react';

export type LabModuleId =
  | 'password'
  | 'encryption'
  | 'hash'
  | 'phishing'
  | 'quiz'
  | 'challenges';

export interface CyberLabProgress {
  completedLabs: LabModuleId[];
  quizBestScore: number;
  quizAttempts: number;
  completedChallengeIds: string[];
  challengePoints: number;
  networkConceptsExplored: string[];
}

export const TOTAL_LAB_COUNT = 36;
export const BASE_COMPLETED_COUNT = 34;
const STORAGE_KEY = 'athif_cyber_lab_progress_v1';

const DEFAULT_PROGRESS: CyberLabProgress = {
  completedLabs: [],
  quizBestScore: 0,
  quizAttempts: 0,
  completedChallengeIds: [],
  challengePoints: 0,
  networkConceptsExplored: [],
};

function loadProgress(): CyberLabProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<CyberLabProgress>;
    return {
      completedLabs: Array.isArray(parsed.completedLabs) ? parsed.completedLabs : [],
      quizBestScore: typeof parsed.quizBestScore === 'number' ? parsed.quizBestScore : 0,
      quizAttempts: typeof parsed.quizAttempts === 'number' ? parsed.quizAttempts : 0,
      completedChallengeIds: Array.isArray(parsed.completedChallengeIds)
        ? parsed.completedChallengeIds
        : [],
      challengePoints:
        typeof parsed.challengePoints === 'number' ? parsed.challengePoints : 0,
      networkConceptsExplored: Array.isArray(parsed.networkConceptsExplored)
        ? parsed.networkConceptsExplored
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function useCyberLabProgress() {
  const [progress, setProgress] = useState<CyberLabProgress>(() => loadProgress());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const markLabCompleted = useCallback((labId: LabModuleId) => {
    setProgress((prev) => {
      if (prev.completedLabs.includes(labId)) return prev;
      return {
        ...prev,
        completedLabs: [...prev.completedLabs, labId],
      };
    });
  }, []);

  const recordQuizResult = useCallback((score: number) => {
    setProgress((prev) => ({
      ...prev,
      completedLabs: prev.completedLabs.includes('quiz')
        ? prev.completedLabs
        : [...prev.completedLabs, 'quiz'],
      quizBestScore: Math.max(prev.quizBestScore, score),
      quizAttempts: prev.quizAttempts + 1,
    }));
  }, []);

  const recordChallengeSolved = useCallback((challengeId: string, points: number) => {
    setProgress((prev) => {
      if (prev.completedChallengeIds.includes(challengeId)) return prev;
      const nextSolved = [...prev.completedChallengeIds, challengeId];
      const nextLabs =
        nextSolved.length >= 5 && !prev.completedLabs.includes('challenges')
          ? ([...prev.completedLabs, 'challenges'] as LabModuleId[])
          : prev.completedLabs;
      return {
        ...prev,
        completedChallengeIds: nextSolved,
        challengePoints: prev.challengePoints + points,
        completedLabs: nextLabs,
      };
    });
  }, []);

  const recordNetworkConcept = useCallback((conceptId: string) => {
    setProgress((prev) => {
      if (prev.networkConceptsExplored.includes(conceptId)) return prev;
      return {
        ...prev,
        networkConceptsExplored: [...prev.networkConceptsExplored, conceptId],
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const completedCount = progress.completedLabs.length;
  const displayedCompleted = Math.min(
    TOTAL_LAB_COUNT,
    BASE_COMPLETED_COUNT + (completedCount >= 6 ? 2 : completedCount >= 3 ? 1 : 0),
  );
  const skillLevel = 'EXPERT';

  return {
    progress,
    completedCount,
    displayedCompleted,
    skillLevel,
    markLabCompleted,
    recordQuizResult,
    recordChallengeSolved,
    recordNetworkConcept,
    resetProgress,
  };
}
