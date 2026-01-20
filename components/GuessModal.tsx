'use client';

import { useState, FormEvent } from 'react';

interface GuessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (guess: string) => void;
  isLoading: boolean;
}

// Inner component that unmounts when modal closes, naturally resetting state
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
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl p-6 w-full max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guess-modal-title"
        onClick={e => e.stopPropagation()}
      >
        <h2 id="guess-modal-title" className="text-xl font-bold mb-4 text-center">Who do you think it is?</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            aria-label="Enter your guess for the mystery person"
            value={guess}
            onChange={e => setGuess(e.target.value)}
            placeholder="Enter your guess..."
            autoFocus
            disabled={isLoading}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 mb-4"
          />

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !guess.trim()}
              className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 transition-colors"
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
  // By conditionally rendering the inner component, state resets when modal closes
  if (!isOpen) return null;

  return <GuessModalContent onClose={onClose} onSubmit={onSubmit} isLoading={isLoading} />;
}
