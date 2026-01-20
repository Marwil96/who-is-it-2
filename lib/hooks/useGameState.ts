'use client';

import { useState, useEffect, useCallback } from 'react';
import { GameState, Stats, QuestionAnswer, INITIAL_STATS } from '@/lib/types';

const GAME_STATE_KEY = 'who-is-it-game';
const STATS_KEY = 'who-is-it-stats';

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently fail - user will lose persistence but game still works
  }
}

export function useGameState() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize from localStorage
  useEffect(() => {
    const today = getToday();
    const savedGame = loadFromStorage<GameState | null>(GAME_STATE_KEY, null);
    const savedStats = loadFromStorage<Stats>(STATS_KEY, INITIAL_STATS);

    // If saved game is from a different day, start fresh
    if (savedGame && savedGame.date === today) {
      setGameState(savedGame);
    } else {
      setGameState({
        date: today,
        questions: [],
        status: 'playing',
        guessedIn: null,
        personName: null,
      });
    }

    setStats(savedStats);
    setIsLoading(false);
  }, []);

  // Save game state whenever it changes
  useEffect(() => {
    if (gameState && !isLoading) {
      saveToStorage(GAME_STATE_KEY, gameState);
    }
  }, [gameState, isLoading]);

  // Save stats whenever they change
  useEffect(() => {
    if (!isLoading) {
      saveToStorage(STATS_KEY, stats);
    }
  }, [stats, isLoading]);

  const addQuestion = useCallback((qa: QuestionAnswer) => {
    setGameState(prev => {
      if (!prev || prev.status !== 'playing') return prev;
      return {
        ...prev,
        questions: [...prev.questions, qa],
      };
    });
  }, []);

  const makeGuess = useCallback((correct: boolean, personName: string) => {
    setGameState(prev => {
      if (!prev || prev.status !== 'playing') return prev;

      const questionsUsed = prev.questions.length;
      const newStatus = correct ? 'won' : 'lost';

      // Update stats using the questionsUsed from prev state
      setStats(statsPrev => {
        const newStats = { ...statsPrev };
        newStats.played += 1;

        if (correct) {
          newStats.won += 1;
          newStats.currentStreak += 1;
          newStats.maxStreak = Math.max(newStats.maxStreak, newStats.currentStreak);

          // Update distribution (questions used, 0-indexed)
          if (questionsUsed >= 0 && questionsUsed < 5) {
            newStats.distribution = [...newStats.distribution];
            newStats.distribution[questionsUsed] += 1;
          }
        } else {
          newStats.currentStreak = 0;
        }

        return newStats;
      });

      return {
        ...prev,
        status: newStatus,
        guessedIn: correct ? questionsUsed : null,
        personName,
      };
    });
  }, []);

  const questionsRemaining = gameState ? 5 - gameState.questions.length : 5;
  const canAskQuestion = gameState?.status === 'playing' && questionsRemaining > 0;
  const canGuess = gameState?.status === 'playing';
  const isGameOver = gameState?.status === 'won' || gameState?.status === 'lost';

  return {
    gameState,
    stats,
    isLoading,
    addQuestion,
    makeGuess,
    questionsRemaining,
    canAskQuestion,
    canGuess,
    isGameOver,
  };
}
