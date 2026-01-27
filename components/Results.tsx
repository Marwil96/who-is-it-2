"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Stats } from "@/lib/types";

interface ResultsProps {
  won: boolean;
  personName: string;
  questionsUsed: number;
  puzzleNumber: number;
  categoryEmoji: string;
  stats: Stats;
  imageUrl?: string;
  isPractice?: boolean;
  onPlayAgain?: () => void;
  isLoadingPlayAgain?: boolean;
}

export function Results({
  won,
  personName,
  questionsUsed,
  puzzleNumber,
  categoryEmoji,
  stats,
  imageUrl,
  isPractice,
  onPlayAgain,
  isLoadingPlayAgain,
}: ResultsProps) {
  const [currentLine, setCurrentLine] = useState(-1);
  const [showImage, setShowImage] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showButton, setShowButton] = useState(false);

  const winMessages = [
    "Case closed.",
    `The victim was ${personName}.`,
    `Solved in ${questionsUsed} interrogation${questionsUsed !== 1 ? "s" : ""}.`,
    "Well played, detective.",
  ];

  const loseMessages = [
    "Case went cold.",
    `The victim was ${personName}.`,
    "They slipped through your fingers.",
    "Better luck next time, detective.",
  ];

  const messages = won ? winMessages : loseMessages;

  useEffect(() => {
    const startDelay = setTimeout(() => setCurrentLine(0), 600);
    return () => clearTimeout(startDelay);
  }, []);

  useEffect(() => {
    if (currentLine >= 0 && currentLine < messages.length) {
      const timer = setTimeout(() => {
        setCurrentLine((prev) => prev + 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (currentLine >= messages.length && !showImage) {
      const imageTimer = setTimeout(() => setShowImage(true), 400);
      return () => clearTimeout(imageTimer);
    }
  }, [currentLine, messages.length, showImage]);

  useEffect(() => {
    if (showImage) {
      const statsTimer = setTimeout(() => setShowStats(true), 800);
      return () => clearTimeout(statsTimer);
    }
  }, [showImage]);

  useEffect(() => {
    if (showStats) {
      const buttonTimer = setTimeout(() => setShowButton(true), 400);
      return () => clearTimeout(buttonTimer);
    }
  }, [showStats]);

  const generateShareText = () => {
    const grid = Array(5)
      .fill(null)
      .map((_, i) => (i < questionsUsed ? (won ? "🟩" : "🟥") : "⬜"))
      .join("");

    const status = won ? "Case closed." : "Case went cold.";

    return `🔍 Who Is It? Case #${puzzleNumber}\n\n${grid}\n${status}\n\nhttps://who-is-it-2.vercel.app/`;
  };

  const handleShare = async () => {
    const text = generateShareText();

    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // User cancelled or error, fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      alert("Copied to clipboard!");
    } catch {
      alert("Unable to copy. Please copy manually.");
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Static noise overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Scanline effect */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute inset-0 bg-gradient-to-b from-transparent ${won ? "via-green-500/[0.03]" : "via-red-500/[0.03]"} to-transparent h-[200%] animate-scan`}
        />
      </div>

      {/* Transmission header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="absolute top-8 left-0 right-0 text-center"
      >
        <span
          className={`${won ? "text-green-500/60" : "text-red-500/60"} font-mono text-xs tracking-[0.3em] uppercase glitch-text`}
        >
          ▸ {isPractice ? "Practice" : `Case #${puzzleNumber}`}{" "}
          {won ? "Closed" : "Cold"}
        </span>
      </motion.div>

      {/* Person image reveal */}
      <AnimatePresence>
        {showImage && imageUrl ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mb-8 relative"
          >
            {/* Polaroid-style frame */}
            <div
              className={`bg-gray-100 p-2 pb-4 shadow-2xl ${won ? "rotate-2" : "-rotate-2"}`}
            >
              <div className="w-32 h-40 bg-gray-800 overflow-hidden">
                <img
                  src={imageUrl}
                  alt={personName}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Pin */}
              <div
                className={`absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full ${won ? "bg-green-500" : "bg-red-500"} shadow-md`}
              />
            </div>
          </motion.div>
        ) : !showImage ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="text-5xl mb-8"
          >
            {categoryEmoji}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="text-5xl mb-8"
          >
            {categoryEmoji}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main message area */}
      <div className="max-w-md px-8 space-y-3">
        {messages.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -10 }}
            animate={currentLine >= index ? { opacity: 1, x: 0 } : {}}
            transition={{
              duration: 0.4,
              ease: "easeOut",
            }}
            className="font-mono text-lg md:text-xl text-gray-100 relative"
          >
            {currentLine >= index && (
              <>
                <span
                  className={`${won ? "text-green-500" : "text-red-500"} mr-2`}
                >
                  &gt;
                </span>
                <span className={currentLine === index ? "typing-cursor" : ""}>
                  {message}
                </span>
              </>
            )}
          </motion.div>
        ))}
      </div>

      {/* Stats section */}
      <AnimatePresence>
        {showStats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-10 grid grid-cols-4 gap-6"
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-100 font-mono">
                {stats.played}
              </div>
              <div className="text-xs text-gray-500 font-mono uppercase tracking-wider">
                Cases
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-100 font-mono">
                {stats.played > 0
                  ? Math.round((stats.won / stats.played) * 100)
                  : 0}
                %
              </div>
              <div className="text-xs text-gray-500 font-mono uppercase tracking-wider">
                Solved
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-amber-400 font-mono">
                {stats.currentStreak}
              </div>
              <div className="text-xs text-gray-500 font-mono uppercase tracking-wider">
                Streak
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-100 font-mono">
                {stats.maxStreak}
              </div>
              <div className="text-xs text-gray-500 font-mono uppercase tracking-wider">
                Best
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action buttons */}
      <AnimatePresence>
        {showButton && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-10 flex flex-col sm:flex-row gap-4"
          >
            {/* Share button - only show for daily games */}
            {!isPractice && (
              <button
                onClick={handleShare}
                className={`px-8 py-3 border ${won ? "border-green-500/50 text-green-500 hover:bg-green-500/10 hover:border-green-500" : "border-red-500/50 text-red-500 hover:bg-red-500/10 hover:border-red-500"} font-mono uppercase tracking-wider text-sm transition-all duration-300 relative overflow-hidden group`}
              >
                <span className="relative z-10">Share Case File</span>
                <div
                  className={`absolute inset-0 ${won ? "bg-green-500/20" : "bg-red-500/20"} translate-y-full group-hover:translate-y-0 transition-transform duration-300`}
                />
              </button>
            )}

            {/* Keep Playing button */}
            {onPlayAgain && (
              <button
                onClick={onPlayAgain}
                disabled={isLoadingPlayAgain}
                className="px-8 py-3 border border-amber-500/50 text-amber-500 hover:bg-amber-500/10 hover:border-amber-500 disabled:border-gray-600 disabled:text-gray-600 font-mono uppercase tracking-wider text-sm transition-all duration-300 relative overflow-hidden group"
              >
                <span className="relative z-10">
                  {isLoadingPlayAgain ? "Loading..." : "Keep Playing"}
                </span>
                <div className="absolute inset-0 bg-amber-500/20 translate-y-full group-hover:translate-y-0 group-disabled:translate-y-full transition-transform duration-300" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* CSS for effects */}
      <style jsx>{`
        @keyframes scan {
          0% {
            transform: translateY(-50%);
          }
          100% {
            transform: translateY(0%);
          }
        }
        .animate-scan {
          animation: scan 4s linear infinite;
        }
        .glitch-text {
          text-shadow:
            0.05em 0 0 rgba(255, 0, 0, 0.75),
            -0.025em -0.05em 0 rgba(0, 255, 0, 0.75),
            0.025em 0.05em 0 rgba(0, 0, 255, 0.75);
          animation: glitch 2s infinite;
        }
        @keyframes glitch {
          0%,
          90%,
          100% {
            opacity: 1;
          }
          92%,
          94% {
            opacity: 0.8;
            transform: translateX(2px);
          }
          93%,
          95% {
            opacity: 0.8;
            transform: translateX(-2px);
          }
        }
        .typing-cursor::after {
          content: "▌";
          animation: blink 0.8s infinite;
          color: ${won ? "#22c55e" : "#ef4444"};
        }
        @keyframes blink {
          0%,
          50% {
            opacity: 1;
          }
          51%,
          100% {
            opacity: 0;
          }
        }
      `}</style>
    </motion.div>
  );
}
