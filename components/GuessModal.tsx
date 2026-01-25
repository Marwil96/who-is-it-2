'use client';

import { useState, FormEvent } from 'react';

interface GuessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (guess: string) => void;
  isLoading: boolean;
}

function GuessModalContent({ onClose, onSubmit, isLoading }: Omit<GuessModalProps, 'isOpen'>) {
  const [guess, setGuess] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (guess.trim() && !isLoading) {
      onSubmit(guess.trim());
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-gray-800 border border-gray-600 rounded-lg p-6 w-full max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guess-modal-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center mb-4">
          <span className="text-amber-500 text-2xl">📋</span>
          <h2 id="guess-modal-title" className="text-lg font-mono text-gray-100 uppercase tracking-wider mt-2">
            Case File: Accusation
          </h2>
        </div>

        <p className="text-gray-400 text-center font-mono text-sm mb-4">
          Who has been kidnapped?
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            aria-label="Enter the name of the kidnapped person"
            value={guess}
            onChange={e => setGuess(e.target.value)}
            placeholder="Type your answer..."
            autoFocus
            disabled={isLoading}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-600 text-gray-100 rounded font-mono text-base placeholder-gray-500 focus:outline-none focus:border-amber-500 mb-4"
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 border border-gray-600 text-gray-300 rounded font-mono text-sm uppercase hover:bg-gray-700 transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isLoading || !guess.trim()}
              className="flex-1 px-4 py-2 bg-amber-600 text-white rounded font-mono text-sm uppercase hover:bg-amber-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Checking...' : 'Submit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function GuessModal({ isOpen, onClose, onSubmit, isLoading }: GuessModalProps) {
  if (!isOpen) return null;
  return <GuessModalContent onClose={onClose} onSubmit={onSubmit} isLoading={isLoading} />;
}
