'use client';

import { useState, useEffect } from 'react';
import { useGameState } from '@/lib/hooks/useGameState';
import { Chat } from '@/components/Chat';
import { QuestionInput } from '@/components/QuestionInput';
import { GuessModal } from '@/components/GuessModal';
import { Results } from '@/components/Results';

interface TodayData {
  hint: string;
  category: string;
  categoryEmoji: string;
  puzzleNumber: number;
}

export default function Home() {
  const {
    gameState,
    stats,
    isLoading: isGameLoading,
    addQuestion,
    makeGuess,
    questionsRemaining,
    canAskQuestion,
    canGuess,
    isGameOver,
  } = useGameState();

  const [todayData, setTodayData] = useState<TodayData | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [isGuessing, setIsGuessing] = useState(false);
  const [showGuessModal, setShowGuessModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch today's hint
  useEffect(() => {
    fetch('/api/today')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setTodayData(data);
        }
      })
      .catch(() => setError('Failed to load today\'s puzzle'));
  }, []);

  const handleAskQuestion = async (question: string) => {
    if (!canAskQuestion || isAsking) return;

    setIsAsking(true);
    setError(null);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          previousQA: gameState?.questions || [],
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        addQuestion({ question, answer: data.answer, valid: data.valid !== false });
      }
    } catch {
      setError('Failed to get answer. Please try again.');
    } finally {
      setIsAsking(false);
    }
  };

  const handleSubmitGuess = async (guess: string) => {
    if (!canGuess || isGuessing) return;

    setIsGuessing(true);
    setError(null);

    try {
      const response = await fetch('/api/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        makeGuess(data.correct, data.person.name);
        setShowGuessModal(false);
        // Update todayData with response data for Results
        if (todayData) {
          setTodayData({
            ...todayData,
            categoryEmoji: data.categoryEmoji,
            puzzleNumber: data.puzzleNumber,
          });
        }
      }
    } catch {
      setError('Failed to check guess. Please try again.');
    } finally {
      setIsGuessing(false);
    }
  };

  if (isGameLoading || !todayData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error && !gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-2xl font-bold text-center">Who Is It?</h1>
        <p className="text-center text-gray-500 text-sm">
          #{todayData.puzzleNumber} {todayData.categoryEmoji}
        </p>
      </header>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto">
        <Chat
          questions={gameState?.questions || []}
          hint={todayData.hint}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="p-2 bg-red-100 text-red-700 text-center text-sm">
          {error}
        </div>
      )}

      {/* Input area */}
      {!isGameOver && (
        <QuestionInput
          onSubmit={handleAskQuestion}
          onGuess={() => setShowGuessModal(true)}
          disabled={!canAskQuestion}
          questionsRemaining={questionsRemaining}
          isLoading={isAsking}
        />
      )}

      {/* Guess modal */}
      <GuessModal
        isOpen={showGuessModal}
        onClose={() => setShowGuessModal(false)}
        onSubmit={handleSubmitGuess}
        isLoading={isGuessing}
      />

      {/* Results */}
      {isGameOver && gameState && (
        <Results
          won={gameState.status === 'won'}
          personName={gameState.personName || ''}
          questionsUsed={gameState.questions.filter(q => q.valid).length}
          puzzleNumber={todayData.puzzleNumber}
          categoryEmoji={todayData.categoryEmoji}
          stats={stats}
        />
      )}
    </main>
  );
}
