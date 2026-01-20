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
    <div className="border-t border-gray-200 p-4 bg-white">
      <div className="max-w-2xl mx-auto">
        <div className="text-center text-sm text-gray-500 mb-3">
          {questionsRemaining} question{questionsRemaining !== 1 ? 's' : ''} remaining
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            aria-label="Ask a question about today's mystery person"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="Ask a question..."
            disabled={disabled || isLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={disabled || isLoading || !question.trim()}
            className="px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? '...' : 'Ask'}
          </button>
        </form>

        <button
          onClick={onGuess}
          disabled={disabled || isLoading}
          className="w-full mt-3 px-6 py-2 bg-green-500 text-white rounded-full hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Make a Guess
        </button>
      </div>
    </div>
  );
}
