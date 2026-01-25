"use client";

import { useState, useEffect } from "react";
import { useGameState } from "@/lib/hooks/useGameState";
import { Chat } from "@/components/Chat";
import { QuestionInput } from "@/components/QuestionInput";
import { GuessModal } from "@/components/GuessModal";
import { Results } from "@/components/Results";
import { EvidenceBoard } from "@/components/EvidenceBoard";
import { IntroSequence } from "@/components/IntroSequence";
import { Clue } from "@/lib/types";
import { Drawer } from "vaul";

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
    startPractice,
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
  const [introContext, setIntroContext] = useState<
    "first_time" | "lost_last" | "won_last" | "returning"
  >("first_time");
  const [isMobile, setIsMobile] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isStartingPractice, setIsStartingPractice] = useState(false);

  // Detect mobile for panel direction
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Determine intro context and show intro
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const introShownToday = sessionStorage.getItem("whoIsIt_introShownToday");

    // Don't show intro if already shown this session for today
    if (introShownToday === today) {
      return;
    }

    // Determine context based on last game result
    const lastResult = localStorage.getItem("whoIsIt_lastGameResult");
    const hasPlayed = localStorage.getItem("whoIsIt_hasPlayed");

    if (!hasPlayed) {
      setIntroContext("first_time");
    } else if (lastResult === "won") {
      setIntroContext("won_last");
    } else if (lastResult === "lost") {
      setIntroContext("lost_last");
    } else {
      setIntroContext("returning");
    }

    setShowIntro(true);
  }, []);

  // Save game result when game ends
  useEffect(() => {
    if (gameState?.status === "won" || gameState?.status === "lost") {
      localStorage.setItem("whoIsIt_lastGameResult", gameState.status);
      localStorage.setItem("whoIsIt_hasPlayed", "true");
    }
  }, [gameState?.status]);

  const handleIntroComplete = () => {
    const today = new Date().toISOString().split("T")[0];
    sessionStorage.setItem("whoIsIt_introShownToday", today);
    setShowIntro(false);
  };

  // Fetch today's data
  useEffect(() => {
    fetch("/api/today")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setTodayData(data);
        }
      })
      .catch(() => setError("Failed to load today's puzzle"));
  }, []);

  const handleAskQuestion = async (question: string) => {
    if (!canAskQuestion || isAsking) return;

    setIsAsking(true);
    setError(null);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          previousQA: gameState?.questions || [],
          practiceId: gameState?.practiceId || undefined,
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
      setError("Failed to get answer. Please try again.");
    } finally {
      setIsAsking(false);
    }
  };

  const handleSubmitGuess = async (guess: string) => {
    if (!canGuess || isGuessing) return;

    setIsGuessing(true);
    setError(null);

    try {
      const response = await fetch("/api/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guess,
          practiceId: gameState?.practiceId || undefined,
        }),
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
        makeGuess(data.correct, data.person.name, data.person.imageUrl);
        setShowGuessModal(false);
      }
    } catch {
      setError("Failed to check guess. Please try again.");
    } finally {
      setIsGuessing(false);
    }
  };

  const handleOpenGuessModal = () => {
    setIsDrawerOpen(false);
    setShowGuessModal(true);
  };

  const handlePlayAgain = async () => {
    setIsStartingPractice(true);
    setError(null);

    try {
      const response = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Exclude the current practice person if any
          excludeIds: gameState?.practiceId ? [gameState.practiceId] : [],
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        startPractice(data.practiceId, data.category, data.categoryEmoji);
      }
    } catch {
      setError("Failed to start practice game. Please try again.");
    } finally {
      setIsStartingPractice(false);
    }
  };

  // Extract clues from questions
  const clues: Clue[] = (gameState?.questions || [])
    .filter((q) => q.valid && q.clue)
    .map((q) => q.clue as Clue);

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
    <main
      className={`h-screen flex flex-col bg-gray-900 overflow-hidden ${wrongGuessShake ? "animate-shake" : ""}`}
    >
      {/* Intro sequence */}
      {showIntro && (
        <IntroSequence
          onComplete={handleIntroComplete}
          context={introContext}
        />
      )}

      {/* Main content */}
      {isMobile ? (
        /* Mobile: Evidence board full screen + drawer for chat */
        <Drawer.Root open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
          <div className="flex-1 min-h-0 relative">
            {/* Evidence Board - full area */}
            <div className="h-full overflow-auto">
              <EvidenceBoard
                clues={clues}
                category={
                  gameState?.isPractice
                    ? gameState.category || todayData.category
                    : todayData.category
                }
                personName={gameState?.personName || null}
                isRevealed={isGameOver}
              />
            </div>

            {/* Drawer trigger - fixed at bottom with safe area support */}
            <Drawer.Trigger asChild>
              <button
                className="fixed left-1/2 -translate-x-1/2 bg-gray-800 border border-gray-600 text-gray-300 px-6 py-3 rounded-full font-mono text-sm shadow-lg hover:bg-gray-700 transition-colors flex items-center gap-2 z-30"
                style={{
                  bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))",
                }}
              >
                <span className="text-green-500">▲</span>
                Open Interrogation
                <span className="bg-amber-600 text-white text-xs px-2 py-0.5 rounded-full">
                  {questionsRemaining}
                </span>
              </button>
            </Drawer.Trigger>
          </div>

          <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-black/60 z-40" />
            <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 flex flex-col bg-gray-900 rounded-t-2xl min-h-[50vh] max-h-[85vh]">
              {/* Drawer handle */}
              <div className="flex justify-center pt-3 pb-2">
                <div className="w-12 h-1.5 bg-gray-600 rounded-full" />
              </div>

              {/* Chat content */}
              <div className="flex-1 overflow-y-auto min-h-0">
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
                  onGuess={handleOpenGuessModal}
                  disabled={!canAskQuestion}
                  questionsRemaining={questionsRemaining}
                  isLoading={isAsking}
                />
              )}
            </Drawer.Content>
          </Drawer.Portal>
        </Drawer.Root>
      ) : (
        /* Desktop: Side-by-side layout */
        <div className="flex-1 flex min-h-0">
          {/* Evidence Board - left side */}
          <div className="w-80 shrink-0 overflow-auto border-r border-gray-700">
            <EvidenceBoard
              clues={clues}
              category={
                gameState?.isPractice
                  ? gameState.category || todayData.category
                  : todayData.category
              }
              personName={gameState?.personName || null}
              isRevealed={isGameOver}
            />
          </div>

          {/* Chat area - right side */}
          <div className="flex-1 flex flex-col min-h-0">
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
                onGuess={handleOpenGuessModal}
                disabled={!canAskQuestion}
                questionsRemaining={questionsRemaining}
                isLoading={isAsking}
              />
            )}
          </div>
        </div>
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
          won={gameState.status === "won"}
          personName={gameState.personName || ""}
          questionsUsed={gameState.questions.filter((q) => q.valid).length}
          puzzleNumber={gameState.isPractice ? 0 : todayData.puzzleNumber}
          categoryEmoji={
            gameState.isPractice
              ? gameState.categoryEmoji || "🔍"
              : todayData.categoryEmoji
          }
          stats={stats}
          imageUrl={gameState.imageUrl || undefined}
          isPractice={gameState.isPractice}
          onPlayAgain={handlePlayAgain}
          isLoadingPlayAgain={isStartingPractice}
        />
      )}

      {/* Shake animation styles */}
      <style jsx global>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-5px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(5px);
          }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </main>
  );
}
