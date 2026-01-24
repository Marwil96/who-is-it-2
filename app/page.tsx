'use client';

import { useState, useEffect } from 'react';
import { useGameState } from '@/lib/hooks/useGameState';
import { Chat } from '@/components/Chat';
import { QuestionInput } from '@/components/QuestionInput';
import { GuessModal } from '@/components/GuessModal';
import { Results } from '@/components/Results';
import { EvidenceBoard } from '@/components/EvidenceBoard';
import { IntroSequence } from '@/components/IntroSequence';
import { Clue } from '@/lib/types';
import { Group, Panel, Separator } from 'react-resizable-panels';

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
  const [showIntro, setShowIntro] = useState(false);
  const [introContext, setIntroContext] = useState<'first_time' | 'lost_last' | 'won_last' | 'returning'>('first_time');
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile for panel direction
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Determine intro context and show intro
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const introShownToday = sessionStorage.getItem('whoIsIt_introShownToday');

    // Don't show intro if already shown this session for today
    if (introShownToday === today) {
      return;
    }

    // Determine context based on last game result
    const lastResult = localStorage.getItem('whoIsIt_lastGameResult');
    const hasPlayed = localStorage.getItem('whoIsIt_hasPlayed');

    if (!hasPlayed) {
      setIntroContext('first_time');
    } else if (lastResult === 'won') {
      setIntroContext('won_last');
    } else if (lastResult === 'lost') {
      setIntroContext('lost_last');
    } else {
      setIntroContext('returning');
    }

    setShowIntro(true);
  }, []);

  // Save game result when game ends
  useEffect(() => {
    if (gameState?.status === 'won' || gameState?.status === 'lost') {
      localStorage.setItem('whoIsIt_lastGameResult', gameState.status);
      localStorage.setItem('whoIsIt_hasPlayed', 'true');
    }
  }, [gameState?.status]);

  const handleIntroComplete = () => {
    const today = new Date().toISOString().split('T')[0];
    sessionStorage.setItem('whoIsIt_introShownToday', today);
    setShowIntro(false);
  };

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
      {/* Intro sequence */}
      {showIntro && <IntroSequence onComplete={handleIntroComplete} context={introContext} />}

      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-4">
        <h1 className="text-xl font-bold text-center text-gray-100 font-mono uppercase tracking-wider">
          Who Is It?
        </h1>
        <p className="text-center text-gray-400 text-sm font-mono">
          Case #{todayData.puzzleNumber}
        </p>
      </header>

      {/* Main content - resizable split layout */}
      <Group
        orientation={isMobile ? 'vertical' : 'horizontal'}
        className="flex-1"
        id="whoIsIt_panelLayout"
      >
        {/* Evidence Board Panel */}
        <Panel
          id="evidence"
          defaultSize={isMobile ? 40 : 30}
          minSize={20}
          maxSize={70}
          className="overflow-hidden"
        >
          <EvidenceBoard
            clues={clues}
            category={todayData.category}
            personName={gameState?.personName || null}
            isRevealed={isGameOver}
          />
        </Panel>

        {/* Resize Handle */}
        <Separator className={`
          ${isMobile ? 'h-2 w-full' : 'w-2 h-full'}
          bg-gray-700 hover:bg-gray-600 active:bg-amber-600
          transition-colors duration-150
          flex items-center justify-center
          group
        `}>
          <div className={`
            ${isMobile ? 'w-8 h-1' : 'w-1 h-8'}
            bg-gray-500 group-hover:bg-gray-400 group-active:bg-amber-400
            rounded-full transition-colors
          `} />
        </Separator>

        {/* Chat Panel */}
        <Panel
          id="chat"
          defaultSize={isMobile ? 60 : 70}
          minSize={30}
          className="flex flex-col overflow-hidden"
        >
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
        </Panel>
      </Group>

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
