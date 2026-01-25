"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { GameState, Stats, QuestionAnswer, INITIAL_STATS } from "@/lib/types";

const GAME_STATE_KEY = "who-is-it-game";
const STATS_KEY = "who-is-it-stats";

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently fail - user will lose persistence but game still works
  }
}

function createDefaultGameState(): GameState {
  const today = getToday();
  return {
    date: today,
    questions: [],
    status: "playing",
    guessedIn: null,
    personName: null,
    imageUrl: null,
  };
}

function getGameStateFromStorage(): GameState {
  const today = getToday();
  const savedGame = loadFromStorage<GameState | null>(GAME_STATE_KEY, null);
  if (savedGame && savedGame.date === today) {
    return savedGame;
  }
  return createDefaultGameState();
}

function getStatsFromStorage(): Stats {
  return loadFromStorage<Stats>(STATS_KEY, INITIAL_STATS);
}

// Subscribe function for useSyncExternalStore - no-op since we don't need external subscriptions
function subscribe() {
  return () => {};
}

// Snapshot functions for hydration detection
function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function useGameState() {
  // Detect if we're on the client
  const isClient = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  // Use lazy initialization that reads from localStorage on client
  const [gameState, setGameState] = useState<GameState>(() => {
    if (typeof window !== "undefined") {
      return getGameStateFromStorage();
    }
    return createDefaultGameState();
  });

  const [stats, setStats] = useState<Stats>(() => {
    if (typeof window !== "undefined") {
      return getStatsFromStorage();
    }
    return INITIAL_STATS;
  });

  // isLoading is false immediately on client since we initialize from localStorage
  const isLoading = !isClient;

  // Save game state whenever it changes (only on client and after initial load)
  // Don't save practice games - they're ephemeral
  useEffect(() => {
    if (isClient && !gameState.isPractice) {
      saveToStorage(GAME_STATE_KEY, gameState);
    }
  }, [gameState, isClient]);

  // Save stats whenever they change
  useEffect(() => {
    if (isClient) {
      saveToStorage(STATS_KEY, stats);
    }
  }, [stats, isClient]);

  const addQuestion = useCallback((qa: QuestionAnswer) => {
    setGameState((prev) => {
      if (prev.status !== "playing") return prev;
      return {
        ...prev,
        questions: [...prev.questions, qa],
      };
    });
  }, []);

  const makeGuess = useCallback(
    (correct: boolean, personName: string, imageUrl?: string) => {
      setGameState((prev) => {
        if (prev.status !== "playing") return prev;

        const questionsUsed = prev.questions.filter((q) => q.valid).length;
        const newStatus = correct ? "won" : "lost";

        // Only update stats for daily games, not practice
        if (!prev.isPractice) {
          setStats((statsPrev) => {
            const newStats = { ...statsPrev };
            newStats.played += 1;

            if (correct) {
              newStats.won += 1;
              newStats.currentStreak += 1;
              newStats.maxStreak = Math.max(
                newStats.maxStreak,
                newStats.currentStreak,
              );

              // Update distribution (questions used, 0-indexed)
              if (questionsUsed >= 0 && questionsUsed < 10) {
                newStats.distribution = [...newStats.distribution];
                newStats.distribution[questionsUsed] += 1;
              }
            } else {
              newStats.currentStreak = 0;
            }

            return newStats;
          });
        }

        return {
          ...prev,
          status: newStatus,
          guessedIn: correct ? questionsUsed : null,
          personName,
          imageUrl: imageUrl || null,
        };
      });
    },
    [],
  );

  const startPractice = useCallback(
    (practiceId: string, category: string, categoryEmoji: string) => {
      setGameState({
        date: getToday(),
        questions: [],
        status: "playing",
        guessedIn: null,
        personName: null,
        imageUrl: null,
        isPractice: true,
        practiceId,
        category,
        categoryEmoji,
      });
    },
    [],
  );

  const resetToDaily = useCallback(() => {
    // Reset to today's daily game (reload from storage or create fresh)
    const dailyState = getGameStateFromStorage();
    // If the stored state is a practice game, create fresh daily state
    if (dailyState.isPractice) {
      setGameState(createDefaultGameState());
    } else {
      setGameState(dailyState);
    }
  }, []);

  const validQuestions = gameState.questions.filter((q) => q.valid).length;
  const questionsRemaining = 5 - validQuestions;
  const canAskQuestion =
    gameState.status === "playing" && questionsRemaining > 0;
  const canGuess = gameState.status === "playing";
  const isGameOver = gameState.status === "won" || gameState.status === "lost";

  return {
    gameState,
    stats,
    isLoading,
    addQuestion,
    makeGuess,
    startPractice,
    resetToDaily,
    questionsRemaining,
    canAskQuestion,
    canGuess,
    isGameOver,
  };
}
