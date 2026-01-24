'use client';

import { Stats } from '@/lib/types';

interface ResultsProps {
  won: boolean;
  personName: string;
  questionsUsed: number;
  puzzleNumber: number;
  categoryEmoji: string;
  stats: Stats;
  imageUrl?: string;
}

export function Results({
  won,
  personName,
  questionsUsed,
  puzzleNumber,
  categoryEmoji,
  stats,
  imageUrl,
}: ResultsProps) {
  const generateShareText = () => {
    const grid = Array(5)
      .fill(null)
      .map((_, i) => (i < questionsUsed ? (won ? '🟩' : '🟥') : '⬜'))
      .join('');

    const status = won ? 'Case closed.' : 'Case went cold.';

    return `🔍 Who Is It? Case #${puzzleNumber}\n\n${grid}\n${status}\n\nwhoisit.game`;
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
      alert('Copied to clipboard!');
    } catch {
      alert('Unable to copy. Please copy manually.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center p-4 z-50">
      <div
        className="bg-gray-800 border border-gray-600 rounded-lg p-6 w-full max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-title"
      >
        {/* Header */}
        <div className="text-center mb-4">
          <span className="text-2xl">🔍</span>
          <h2 id="results-title" className="text-lg font-mono text-gray-100 uppercase tracking-wider mt-2">
            Case #{puzzleNumber} - {won ? 'Closed' : 'Cold'}
          </h2>
        </div>

        {/* Victim reveal */}
        <div className="flex items-center gap-4 bg-gray-900 p-4 rounded mb-4">
          <div className="w-16 h-20 bg-gray-700 rounded flex items-center justify-center overflow-hidden">
            {imageUrl ? (
              <img src={imageUrl} alt={personName} className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl">{categoryEmoji}</span>
            )}
          </div>
          <div>
            <div className="text-gray-100 font-bold text-lg">{personName}</div>
            <div className="text-gray-400 font-mono text-sm">
              {won ? `Solved in ${questionsUsed} interrogation${questionsUsed !== 1 ? 's' : ''}` : 'Got away'}
            </div>
          </div>
        </div>

        {/* Result message */}
        <div className={`text-center py-3 rounded mb-4 font-mono ${
          won ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
        }`}>
          {won ? '"Well played, detective. You got me."' : '"Better luck next time, detective."'}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="text-center">
            <div className="text-xl font-bold text-gray-100">{stats.played}</div>
            <div className="text-xs text-gray-500 font-mono">Cases</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-gray-100">
              {stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0}%
            </div>
            <div className="text-xs text-gray-500 font-mono">Solved</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-amber-400">🔥 {stats.currentStreak}</div>
            <div className="text-xs text-gray-500 font-mono">Streak</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold text-gray-100">{stats.maxStreak}</div>
            <div className="text-xs text-gray-500 font-mono">Best</div>
          </div>
        </div>

        {/* Share button */}
        <button
          onClick={handleShare}
          className="w-full px-4 py-3 bg-green-600 text-white rounded font-mono uppercase hover:bg-green-500 transition-colors"
        >
          Share Case File
        </button>
      </div>
    </div>
  );
}
