'use client';

import { Stats } from '@/lib/types';

interface ResultsProps {
  won: boolean;
  personName: string;
  questionsUsed: number;
  puzzleNumber: number;
  categoryEmoji: string;
  stats: Stats;
}

export function Results({
  won,
  personName,
  questionsUsed,
  puzzleNumber,
  categoryEmoji,
  stats,
}: ResultsProps) {
  const generateShareText = () => {
    const grid = Array(10)
      .fill(null)
      .map((_, i) => (i < questionsUsed ? (won ? '🟩' : '🟥') : '⬜'))
      .join('');

    return `Who Is It? #${puzzleNumber} ${categoryEmoji}\n\n${grid}\n\nwhoisit.game`;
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
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div
        className="bg-white rounded-2xl p-6 w-full max-w-md text-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="results-title"
      >
        {/* Result */}
        <div className="text-4xl mb-2">{won ? '🎉' : '😔'}</div>
        <h2 id="results-title" className="text-xl font-bold mb-2">
          {won ? 'You got it!' : 'Not this time'}
        </h2>
        <p className="text-gray-600 mb-6">
          It was <span className="font-semibold">{personName}</span>
        </p>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.played}</div>
            <div className="text-xs text-gray-500">Played</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">
              {stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0}%
            </div>
            <div className="text-xs text-gray-500">Win %</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.currentStreak}</div>
            <div className="text-xs text-gray-500">Streak</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{stats.maxStreak}</div>
            <div className="text-xs text-gray-500">Max</div>
          </div>
        </div>

        {/* Distribution */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-500 mb-2">Question Distribution</h3>
          <div className="flex flex-col gap-1">
            {stats.distribution.map((count, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-4 text-xs text-gray-500">{index + 1}</div>
                <div className="flex-1 bg-gray-200 rounded h-5">
                  <div
                    className="bg-green-500 h-5 rounded flex items-center justify-end pr-2"
                    style={{
                      width: `${Math.max(
                        (count / Math.max(...stats.distribution, 1)) * 100,
                        count > 0 ? 10 : 0
                      )}%`,
                    }}
                  >
                    {count > 0 && (
                      <span className="text-xs text-white font-semibold">{count}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Share button */}
        <button
          onClick={handleShare}
          className="w-full px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
        >
          Share Results
        </button>

        {/* Next puzzle countdown could go here */}
      </div>
    </div>
  );
}
