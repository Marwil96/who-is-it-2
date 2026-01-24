'use client';

import { Clue } from '@/lib/types';

interface EvidenceBoardProps {
  clues: Clue[];
  category: string;
  personName: string | null;
  imageUrl?: string;
  isRevealed: boolean;
}

export function EvidenceBoard({
  clues,
  category,
  personName,
  imageUrl,
  isRevealed,
}: EvidenceBoardProps) {
  return (
    <div className="relative h-full bg-amber-100 p-4 overflow-y-auto" style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.08'/%3E%3C/svg%3E")`,
    }}>
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-lg font-bold text-amber-900 uppercase tracking-wider">
          Evidence Board
        </h2>
        <div className="w-16 h-0.5 bg-amber-900 mx-auto mt-1" />
      </div>

      {/* Victim Photo */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          {/* Push pin */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-red-600 rounded-full shadow-md z-10" />

          {/* Photo frame */}
          <div className={`bg-white p-2 shadow-lg rotate-1 border-4 border-white transition-transform duration-500 ${isRevealed ? 'scale-105' : ''}`}>
            <div className={`w-32 h-40 flex items-center justify-center transition-all duration-700 relative overflow-hidden ${
              isRevealed ? 'bg-gray-200' : 'bg-gray-800'
            }`}>
              {/* Scanline effect when not revealed */}
              {!isRevealed && (
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-700/50 to-transparent animate-scanDown" />
              )}

              {isRevealed && imageUrl ? (
                <img
                  src={imageUrl}
                  alt={personName || 'Victim'}
                  className="w-full h-full object-cover animate-fadeIn"
                />
              ) : isRevealed && !imageUrl ? (
                <span className="text-gray-600 text-sm text-center px-2 animate-fadeIn">{personName}</span>
              ) : (
                <span className="text-gray-500 text-4xl animate-pulse">?</span>
              )}
            </div>
            {isRevealed && personName && (
              <div className="text-center mt-2 font-bold text-gray-800 text-sm animate-fadeIn">
                {personName}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Category card */}
      <div className="mb-4">
        <div className="relative inline-block">
          <div className="absolute -top-1 left-2 w-3 h-3 bg-yellow-500 rounded-full shadow" />
          <div className="bg-yellow-50 border border-yellow-200 px-3 py-2 shadow-sm -rotate-1">
            <span className="text-xs text-yellow-800 uppercase font-semibold">Victim Profile</span>
            <div className="text-yellow-900 font-bold">{category}</div>
          </div>
        </div>
      </div>

      {/* Clues */}
      <div className="space-y-3">
        {clues.length === 0 ? (
          <div className="text-amber-700 text-sm italic text-center py-4 animate-pulse">
            No evidence collected yet...
          </div>
        ) : (
          clues.map((clue, index) => (
            <ClueCard key={index} clue={clue} index={index} isNew={index === clues.length - 1} />
          ))
        )}
      </div>

      {/* Red strings connecting clues to photo */}
      {clues.length > 0 && (
        <svg className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
          <defs>
            <linearGradient id="stringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          {clues.map((_, i) => (
            <line
              key={i}
              x1="50%"
              y1="180"
              x2="15%"
              y2={290 + i * 60}
              stroke="url(#stringGrad)"
              strokeWidth="1"
              className="animate-drawLine"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </svg>
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes pinDrop {
          0% { transform: translateY(-20px) scale(0.8); opacity: 0; }
          60% { transform: translateY(5px) scale(1.05); }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scanDown {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        @keyframes drawLine {
          from { stroke-dashoffset: 200; }
          to { stroke-dashoffset: 0; }
        }
        .animate-pinDrop { animation: pinDrop 0.4s ease-out forwards; }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out; }
        .animate-scanDown { animation: scanDown 2s linear infinite; }
        .animate-drawLine {
          stroke-dasharray: 200;
          animation: drawLine 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

function ClueCard({ clue, index, isNew }: { clue: Clue; index: number; isNew: boolean }) {
  const rotations = ['-rotate-1', 'rotate-1', '-rotate-2', 'rotate-2', 'rotate-0'];
  const rotation = rotations[index % rotations.length];

  return (
    <div className={`relative ${rotation} ${isNew ? 'animate-pinDrop' : ''}`}>
      {/* Push pin with bounce */}
      <div className={`absolute -top-1 left-3 w-2.5 h-2.5 bg-red-500 rounded-full shadow-sm z-10 ${isNew ? 'animate-bounce' : ''}`}
           style={{ animationIterationCount: isNew ? 3 : 0 }} />

      {/* Clue note */}
      <div className={`bg-white border border-gray-200 px-3 py-2 shadow-sm ${isNew ? 'ring-2 ring-amber-400 ring-opacity-50' : ''}`}>
        <div className="flex items-start gap-2">
          <span className="text-lg">{clue.icon}</span>
          <div>
            <span className="text-xs text-gray-500 uppercase">{clue.type}</span>
            <div className="text-gray-800 font-medium text-sm">{clue.text}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
