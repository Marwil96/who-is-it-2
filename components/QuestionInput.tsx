'use client';

import { useState, FormEvent } from 'react';

interface QuestionInputProps {
  onSubmit: (question: string) => void;
  onGuess: () => void;
  disabled: boolean;
  questionsRemaining: number;
  isLoading: boolean;
}

export function QuestionInput({
  onSubmit,
  onGuess,
  disabled,
  questionsRemaining,
  isLoading,
}: QuestionInputProps) {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (question.trim() && !disabled && !isLoading) {
      onSubmit(question.trim());
      setQuestion('');
    }
  };

  return (
    <div className="border-t border-gray-700 p-4 bg-gray-800">
      <div className="text-center text-xs font-mono text-gray-400 mb-3 uppercase tracking-wider">
        {questionsRemaining} interrogation{questionsRemaining !== 1 ? 's' : ''} remaining
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          aria-label="Ask the kidnapper a question"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="Ask the kidnapper..."
          disabled={disabled || isLoading}
          className="flex-1 px-4 py-2 bg-gray-900 border border-gray-600 text-gray-100 rounded font-mono text-base placeholder-gray-500 focus:outline-none focus:border-green-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || isLoading || !question.trim()}
          className="px-4 py-2 bg-green-600 text-white rounded font-mono text-sm uppercase hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? '...' : 'Ask'}
        </button>
      </form>

      <button
        onClick={onGuess}
        disabled={isLoading}
        className="w-full mt-3 px-4 py-2 bg-amber-600 text-white rounded font-mono text-sm uppercase hover:bg-amber-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      >
        Make Accusation
      </button>
    </div>
  );
}
