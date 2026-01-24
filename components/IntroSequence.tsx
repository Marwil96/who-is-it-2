'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

type IntroContext = 'first_time' | 'lost_last' | 'won_last' | 'returning';

interface IntroSequenceProps {
  onComplete: () => void;
  context: IntroContext;
}

const messagesByContext: Record<IntroContext, string[]> = {
  first_time: [
    "Detective...",
    "I have someone rather... famous.",
    "5 questions. That's all you get.",
    "Tick tock.",
  ],
  lost_last: [
    "Back so soon?",
    "Your last victim wasn't so lucky...",
    "Let's see if you do better this time.",
    "5 questions. Don't waste them.",
  ],
  won_last: [
    "Impressive work yesterday, detective.",
    "But this one won't be so easy.",
    "I've picked someone... special.",
    "5 questions. Make them count.",
  ],
  returning: [
    "Another day, another case.",
    "Someone new is waiting to be found.",
    "5 questions. Same rules.",
    "Let's play.",
  ],
};

export function IntroSequence({ onComplete, context }: IntroSequenceProps) {
  const [currentLine, setCurrentLine] = useState(-1);
  const [showButton, setShowButton] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const messages = messagesByContext[context];

  useEffect(() => {
    // Start sequence after brief delay
    const startDelay = setTimeout(() => setCurrentLine(0), 800);
    return () => clearTimeout(startDelay);
  }, []);

  useEffect(() => {
    if (currentLine >= 0 && currentLine < messages.length) {
      const timer = setTimeout(() => {
        setCurrentLine(prev => prev + 1);
      }, 1200);
      return () => clearTimeout(timer);
    } else if (currentLine >= messages.length) {
      const buttonTimer = setTimeout(() => setShowButton(true), 400);
      return () => clearTimeout(buttonTimer);
    }
  }, [currentLine, messages.length]);

  const handleBegin = () => {
    setIsExiting(true);
    setTimeout(onComplete, 600);
  };

  return (
    <AnimatePresence>
      {!isExiting ? (
        <motion.div
          className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden"
          exit={{ opacity: 0 }}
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
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/[0.03] to-transparent h-[200%] animate-scan" />
          </div>

          {/* Transmission header */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="absolute top-8 left-0 right-0 text-center"
          >
            <span className="text-green-500/60 font-mono text-xs tracking-[0.3em] uppercase glitch-text">
              ▸ Incoming Transmission
            </span>
          </motion.div>

          {/* Main message area */}
          <div className="max-w-md px-8 space-y-4">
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
                    <span className="text-green-500 mr-2">&gt;</span>
                    <span className={currentLine === index ? 'typing-cursor' : ''}>
                      {message}
                    </span>
                  </>
                )}
              </motion.div>
            ))}
          </div>

          {/* Begin button */}
          <AnimatePresence>
            {showButton && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                onClick={handleBegin}
                className="mt-12 px-8 py-3 border border-green-500/50 text-green-500 font-mono uppercase tracking-wider text-sm hover:bg-green-500/10 hover:border-green-500 transition-all duration-300 relative overflow-hidden group"
              >
                <span className="relative z-10">Begin Investigation</span>
                <div className="absolute inset-0 bg-green-500/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Skip button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            whileHover={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            onClick={handleBegin}
            className="absolute bottom-8 right-8 text-gray-500 font-mono text-xs uppercase tracking-wider hover:text-gray-300 transition-colors"
          >
            Skip →
          </motion.button>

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
              color: #22c55e;
            }
            @keyframes blink {
              0%, 50% { opacity: 1; }
              51%, 100% { opacity: 0; }
            }
          `}</style>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
