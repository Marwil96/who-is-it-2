'use client';

import { useState, useEffect } from 'react';
import { useGameState } from '@/lib/hooks/useGameState';
import { Chat } from '@/components/Chat';
import { QuestionInput } from '@/components/QuestionInput';
import { GuessModal } from '@/components/GuessModal';
import { Results } from '@/components/Results';
import { EvidenceBoard } from '@/components/EvidenceBoard';
import { Clue } from '@/lib/types';

interface TodayData {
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
  const [wrongGuessShake, setWrongGuessShake] = useState(false);

  // Fetch today's data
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
        addQuestion({
          question,
          answer: data.answer,
          valid: data.valid !== false,
          clue: data.clue || undefined,
        });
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
        if (!data.correct) {
          // Wrong guess - trigger shake effect
          setWrongGuessShake(true);
          setTimeout(() => setWrongGuessShake(false), 500);
        }
        makeGuess(data.correct, data.person.name);
        setShowGuessModal(false);
      }
    } catch {
      setError('Failed to check guess. Please try again.');
    } finally {
      setIsGuessing(false);
    }
  };

  // Extract clues from questions
  const clues: Clue[] = (gameState?.questions || [])
    .filter(q => q.valid && q.clue)
    .map(q => q.clue as Clue);

  if (isGameLoading || !todayData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-gray-500 font-mono">Loading case files...</div>
      </div>
    );
  }

  if (error && !gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-red-500 font-mono">{error}</div>
      </div>
    );
  }

  return (
    <main className={`min-h-screen flex flex-col bg-gray-900 ${wrongGuessShake ? 'animate-shake' : ''}`}>
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-4">
        <h1 className="text-xl font-bold text-center text-gray-100 font-mono uppercase tracking-wider">
          Who Is It?
        </h1>
        <p className="text-center text-gray-400 text-sm font-mono">
          Case #{todayData.puzzleNumber}
        </p>
      </header>

      {/* Main content - split layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Evidence Board - left side on desktop, collapsible on mobile */}
        <div className="lg:w-80 lg:flex-shrink-0 h-48 lg:h-auto overflow-hidden border-b lg:border-b-0 lg:border-r border-gray-700">
          <EvidenceBoard
            clues={clues}
            category={todayData.category}
            personName={gameState?.personName || null}
            isRevealed={isGameOver}
          />
        </div>

        {/* Chat area - right side */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <Chat questions={gameState?.questions || []} />
          </div>

          {/* Error message */}
          {error && (
            <div className="p-2 bg-red-900/50 text-red-400 text-center text-sm font-mono">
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
        </div>
      </div>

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

      {/* Shake animation styles */}
      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </main>
  );
}
