'use client';

import { useState, useEffect, FormEvent, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface GuessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (guess: string) => void;
  isLoading: boolean;
}

function GuessModalContent({ onClose, onSubmit, isLoading }: Omit<GuessModalProps, 'isOpen'>) {
  const [guess, setGuess] = useState('');
  const [currentLine, setCurrentLine] = useState(-1);
  const [showInput, setShowInput] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const messages = [
    "Making an accusation...",
    "This is your chance, detective.",
    "Who has been kidnapped?",
  ];

  useEffect(() => {
    const startDelay = setTimeout(() => setCurrentLine(0), 400);
    return () => clearTimeout(startDelay);
  }, []);

  useEffect(() => {
    if (currentLine >= 0 && currentLine < messages.length) {
      const timer = setTimeout(() => {
        setCurrentLine(prev => prev + 1);
      }, 800);
      return () => clearTimeout(timer);
    } else if (currentLine >= messages.length) {
      const inputTimer = setTimeout(() => {
        setShowInput(true);
        // Focus input after it appears
        setTimeout(() => inputRef.current?.focus(), 100);
      }, 300);
      return () => clearTimeout(inputTimer);
    }
  }, [currentLine, messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (guess.trim() && !isLoading) {
      onSubmit(guess.trim());
    }
  };

  const handleBack = () => {
    setIsExiting(true);
    setTimeout(onClose, 400);
  };

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="guess-modal-title"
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
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-500/[0.03] to-transparent h-[200%] animate-scan" />
          </div>

          {/* Transmission header */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="absolute top-8 left-0 right-0 text-center"
          >
            <span id="guess-modal-title" className="text-amber-500/60 font-mono text-xs tracking-[0.3em] uppercase glitch-text">
              ▸ Case File: Accusation
            </span>
          </motion.div>

          {/* Warning icon */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="text-5xl mb-8"
          >
            ⚠️
          </motion.div>

          {/* Main message area */}
          <div className="max-w-md px-8 space-y-3 mb-8">
            {messages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={currentLine >= index ? { opacity: 1, x: 0 } : {}}
                transition={{
                  duration: 0.4,
                  ease: "easeOut"
                }}
                className="font-mono text-lg md:text-xl text-gray-100 relative"
              >
                {currentLine >= index && (
                  <>
                    <span className="text-amber-500 mr-2">&gt;</span>
                    <span className={currentLine === index && !showInput ? 'typing-cursor' : ''}>
                      {message}
                    </span>
                  </>
                )}
              </motion.div>
            ))}
          </div>

          {/* Input section */}
          <AnimatePresence>
            {showInput && (
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                onSubmit={handleSubmit}
                className="w-full max-w-md px-8"
              >
                <div className="relative mb-6">
                  <input
                    ref={inputRef}
                    type="text"
                    aria-label="Enter the name of the kidnapped person"
                    value={guess}
                    onChange={e => setGuess(e.target.value)}
                    placeholder="Enter name..."
                    disabled={isLoading}
                    className="w-full px-4 py-4 bg-transparent border-b-2 border-amber-500/50 text-gray-100 font-mono text-lg text-center placeholder-gray-600 focus:outline-none focus:border-amber-500 transition-colors disabled:opacity-50"
                  />
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-amber-500/20" />
                </div>

                <div className="flex gap-4 justify-center">
                  <motion.button
                    type="button"
                    onClick={handleBack}
                    disabled={isLoading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-8 py-3 border border-gray-600 text-gray-400 font-mono uppercase tracking-wider text-sm hover:border-gray-500 hover:text-gray-300 transition-all duration-300"
                  >
                    Back
                  </motion.button>
                  <motion.button
                    type="submit"
                    disabled={isLoading || !guess.trim()}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-8 py-3 border border-amber-500/50 text-amber-500 font-mono uppercase tracking-wider text-sm hover:bg-amber-500/10 hover:border-amber-500 disabled:border-gray-600 disabled:text-gray-600 disabled:hover:bg-transparent transition-all duration-300 relative overflow-hidden group"
                  >
                    <span className="relative z-10">
                      {isLoading ? 'Checking...' : 'Accuse'}
                    </span>
                    <div className="absolute inset-0 bg-amber-500/20 translate-y-full group-hover:translate-y-0 group-disabled:translate-y-full transition-transform duration-300" />
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Back button (before input shows) */}
          {!showInput && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              whileHover={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              onClick={handleBack}
              className="absolute bottom-8 right-8 text-gray-500 font-mono text-xs uppercase tracking-wider hover:text-gray-300 transition-colors"
            >
              ← Back
            </motion.button>
          )}

          {/* CSS for effects */}
          <style jsx>{`
            @keyframes scan {
              0% { transform: translateY(-50%); }
              100% { transform: translateY(0%); }
            }
            .animate-scan {
              animation: scan 4s linear infinite;
            }
            .glitch-text {
              text-shadow:
                0.05em 0 0 rgba(255,0,0,0.75),
                -0.025em -0.05em 0 rgba(0,255,0,0.75),
                0.025em 0.05em 0 rgba(0,0,255,0.75);
              animation: glitch 2s infinite;
            }
            @keyframes glitch {
              0%, 90%, 100% { opacity: 1; }
              92%, 94% { opacity: 0.8; transform: translateX(2px); }
              93%, 95% { opacity: 0.8; transform: translateX(-2px); }
            }
            .typing-cursor::after {
              content: '▌';
              animation: blink 0.8s infinite;
              color: #f59e0b;
            }
            @keyframes blink {
              0%, 50% { opacity: 1; }
              51%, 100% { opacity: 0; }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function GuessModal({ isOpen, onClose, onSubmit, isLoading }: GuessModalProps) {
  if (!isOpen) return null;
  return <GuessModalContent onClose={onClose} onSubmit={onSubmit} isLoading={isLoading} />;
}
