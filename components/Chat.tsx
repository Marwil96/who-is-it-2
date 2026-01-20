'use client';

import { QuestionAnswer } from '@/lib/types';

interface ChatProps {
  questions: QuestionAnswer[];
  hint: string;
}

export function Chat({ questions, hint }: ChatProps) {
  return (
    <div className="flex flex-col gap-4 p-4 max-w-2xl mx-auto">
      {/* Hint */}
      <div className="text-center text-gray-500 text-sm mb-4">
        Today&apos;s person: <span className="font-semibold">{hint}</span>
      </div>

      {/* Q&A History */}
      {questions.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          Ask your first question to begin!
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {questions.map((qa, index) => (
            <div key={index} className="flex flex-col gap-2">
              {/* Question */}
              <div className="flex justify-end">
                <div className="bg-blue-500 text-white px-4 py-2 rounded-2xl rounded-br-md max-w-[80%]">
                  {qa.question}
                </div>
              </div>
              {/* Answer */}
              <div className="flex justify-start">
                <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-2xl rounded-bl-md max-w-[80%]">
                  {qa.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
