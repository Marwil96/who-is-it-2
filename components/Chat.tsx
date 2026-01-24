'use client';

import { QuestionAnswer } from '@/lib/types';

interface ChatProps {
  questions: QuestionAnswer[];
}

export function Chat({ questions }: ChatProps) {
  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-y-auto bg-gray-900">
      {/* Header */}
      <div className="text-center py-4 border-b border-gray-700">
        <span className="text-green-500 font-mono text-xs uppercase tracking-widest">
          ▸ Secure Channel Active
        </span>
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
            <div key={index} className="flex flex-col gap-3">
              {/* Player question */}
              <div className="flex justify-end">
                <div className="bg-blue-600 text-white px-4 py-2 rounded-lg max-w-[85%] font-mono text-sm">
                  {qa.question}
                </div>
              </div>

              {/* Kidnapper response */}
              <div className="flex justify-start">
                <div className={`max-w-[85%] ${qa.valid ? '' : 'opacity-60'}`}>
                  <div className="text-green-500 font-mono text-xs mb-1 uppercase">
                    ▸ Incoming Transmission
                  </div>
                  <div className={`border px-4 py-3 font-mono text-sm ${
                    qa.valid
                      ? 'bg-gray-800 border-green-500/30 text-gray-100'
                      : 'bg-gray-800 border-orange-500/30 text-orange-200'
                  }`}>
                    &quot;{qa.answer}&quot;
                  </div>
                  {!qa.valid && (
                    <div className="text-orange-400 font-mono text-xs mt-1">
                      ⚠ Question rejected - doesn&apos;t count
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
