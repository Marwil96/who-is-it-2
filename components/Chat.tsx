"use client";

import { QuestionAnswer } from "@/lib/types";
import { useEffect, useRef } from "react";

interface ChatProps {
  questions: QuestionAnswer[];
}

export function Chat({ questions }: ChatProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [questions]);

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-y-auto bg-gray-900 min-h-[50vh]">
      {/* Header with glitch effect */}
      <div className="text-center py-4 border-b border-gray-700 relative overflow-hidden">
        <span className="text-green-500 font-mono text-xs uppercase tracking-widest glitch-text">
          ▸ Secure Channel Active
        </span>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-green-500/5 to-transparent animate-scan" />
      </div>

      {/* Q&A History */}
      {questions.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-gray-500 font-mono text-sm text-center">
            Begin interrogation...
            <div className="mt-2 animate-pulse">▌</div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {questions.map((qa, index) => (
            <div key={index} className="flex flex-col gap-3 animate-fadeIn">
              {/* Player question */}
              <div className="flex justify-end">
                <div className="bg-blue-600 text-white px-4 py-2 rounded-lg max-w-[85%] font-mono text-sm animate-slideInRight">
                  {qa.question}
                </div>
              </div>

              {/* Kidnapper response */}
              <div className="flex justify-start">
                <div
                  className={`max-w-[85%] animate-slideInLeft ${qa.valid ? "" : "opacity-60"}`}
                >
                  <div className="text-green-500 font-mono text-xs mb-1 uppercase flex items-center gap-2">
                    <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    Incoming Transmission
                  </div>
                  <div
                    className={`border px-4 py-3 font-mono text-sm relative overflow-hidden ${
                      qa.valid
                        ? "bg-gray-800 border-green-500/30 text-gray-100"
                        : "bg-gray-800 border-orange-500/30 text-orange-200"
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-b from-green-500/5 to-transparent pointer-events-none" />
                    &quot;{qa.answer}&quot;
                  </div>
                  {!qa.valid && (
                    <div className="text-orange-400 font-mono text-xs mt-1 animate-pulse">
                      ⚠ Question rejected - doesn&apos;t count
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      )}

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes scan {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(100%);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-slideInRight {
          animation: slideInRight 0.3s ease-out;
        }
        .animate-slideInLeft {
          animation: slideInLeft 0.4s ease-out;
        }
        .animate-scan {
          animation: scan 3s linear infinite;
        }
        .glitch-text {
          text-shadow:
            0.05em 0 0 rgba(255, 0, 0, 0.75),
            -0.025em -0.05em 0 rgba(0, 255, 0, 0.75),
            0.025em 0.05em 0 rgba(0, 0, 255, 0.75);
        }
      `}</style>
    </div>
  );
}
