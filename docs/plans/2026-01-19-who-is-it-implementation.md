# Who Is It? Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a daily web game where an AI pretends to be a famous person and players get 5 questions to guess who it is.

**Architecture:** Next.js 14 App Router with server-side API routes to hide the mystery person. Local storage for game state and stats. OpenAI GPT-4o-mini for AI responses.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, OpenAI API, Vercel AI SDK

---

## Task 1: Project Setup

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `.env.local`
- Create: `.env.example`
- Create: `.gitignore`

**Step 1: Initialize Next.js project**

Run:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm
```

Expected: Project scaffolded with Next.js 14, TypeScript, Tailwind

**Step 2: Install additional dependencies**

Run:
```bash
npm install ai openai
```

Expected: Vercel AI SDK and OpenAI SDK installed

**Step 3: Create environment files**

Create `.env.example`:
```
OPENAI_API_KEY=your_openai_api_key_here
```

Create `.env.local` with your actual key (don't commit this).

**Step 4: Update .gitignore**

Ensure `.env.local` is in `.gitignore` (create-next-app should handle this).

**Step 5: Verify setup**

Run:
```bash
npm run dev
```

Expected: App runs on http://localhost:3000

**Step 6: Commit**

```bash
git add -A
git commit -m "chore: initialize Next.js project with TypeScript and Tailwind"
```

---

## Task 2: Data Layer - Daily Person Schedule

**Files:**
- Create: `data/people.json`
- Create: `lib/people.ts`
- Create: `lib/people.test.ts`

**Step 1: Create the people data file**

Create `data/people.json`:
```json
{
  "2026-01-19": {
    "name": "Albert Einstein",
    "aliases": ["einstein", "albert einstein"],
    "hint": "Physicist",
    "category": "science"
  },
  "2026-01-20": {
    "name": "Beyoncé",
    "aliases": ["beyonce", "beyonce knowles", "beyoncé knowles"],
    "hint": "Entertainer",
    "category": "music"
  },
  "2026-01-21": {
    "name": "Leonardo da Vinci",
    "aliases": ["da vinci", "leonardo davinci", "davinci"],
    "hint": "Renaissance Artist",
    "category": "art"
  },
  "2026-01-22": {
    "name": "Oprah Winfrey",
    "aliases": ["oprah"],
    "hint": "Media Personality",
    "category": "entertainment"
  },
  "2026-01-23": {
    "name": "Michael Jordan",
    "aliases": ["jordan", "mj", "air jordan"],
    "hint": "Athlete",
    "category": "sports"
  },
  "2026-01-24": {
    "name": "Marie Curie",
    "aliases": ["curie", "madame curie"],
    "hint": "Scientist",
    "category": "science"
  },
  "2026-01-25": {
    "name": "Elvis Presley",
    "aliases": ["elvis", "the king"],
    "hint": "Musician",
    "category": "music"
  }
}
```

**Step 2: Create the people library**

Create `lib/people.ts`:
```typescript
import peopleData from '@/data/people.json';

export interface Person {
  name: string;
  aliases: string[];
  hint: string;
  category: string;
}

interface PeopleData {
  [date: string]: Person;
}

const people: PeopleData = peopleData;

export function getTodaysPerson(): Person | null {
  const today = new Date().toISOString().split('T')[0];
  return people[today] || null;
}

export function getPersonByDate(date: string): Person | null {
  return people[date] || null;
}

export function checkGuess(guess: string, person: Person): boolean {
  const normalizedGuess = guess.toLowerCase().trim();
  const normalizedName = person.name.toLowerCase();

  if (normalizedGuess === normalizedName) {
    return true;
  }

  return person.aliases.some(alias => alias.toLowerCase() === normalizedGuess);
}

export function getPuzzleNumber(date: string): number {
  // Launch date: 2026-01-19
  const launchDate = new Date('2026-01-19');
  const currentDate = new Date(date);
  const diffTime = currentDate.getTime() - launchDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}

export function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    science: '🔬',
    music: '🎤',
    art: '🎨',
    entertainment: '🎭',
    sports: '⚽',
    politics: '🏛️',
    literature: '📚',
    film: '🎬',
  };
  return emojiMap[category] || '🎭';
}
```

**Step 3: Write tests for people library**

Create `lib/people.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { checkGuess, getPuzzleNumber, getCategoryEmoji } from './people';

describe('checkGuess', () => {
  const person = {
    name: 'Albert Einstein',
    aliases: ['einstein', 'albert einstein'],
    hint: 'Physicist',
    category: 'science',
  };

  it('returns true for exact match', () => {
    expect(checkGuess('Albert Einstein', person)).toBe(true);
  });

  it('returns true for case-insensitive match', () => {
    expect(checkGuess('albert einstein', person)).toBe(true);
  });

  it('returns true for alias match', () => {
    expect(checkGuess('einstein', person)).toBe(true);
  });

  it('returns false for incorrect guess', () => {
    expect(checkGuess('Isaac Newton', person)).toBe(false);
  });

  it('handles whitespace', () => {
    expect(checkGuess('  einstein  ', person)).toBe(true);
  });
});

describe('getPuzzleNumber', () => {
  it('returns 1 for launch date', () => {
    expect(getPuzzleNumber('2026-01-19')).toBe(1);
  });

  it('returns correct number for later dates', () => {
    expect(getPuzzleNumber('2026-01-20')).toBe(2);
    expect(getPuzzleNumber('2026-01-25')).toBe(7);
  });
});

describe('getCategoryEmoji', () => {
  it('returns correct emoji for known categories', () => {
    expect(getCategoryEmoji('science')).toBe('🔬');
    expect(getCategoryEmoji('music')).toBe('🎤');
  });

  it('returns default emoji for unknown categories', () => {
    expect(getCategoryEmoji('unknown')).toBe('🎭');
  });
});
```

**Step 4: Install and configure Vitest**

Run:
```bash
npm install -D vitest @vitejs/plugin-react
```

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
```

Add to `package.json` scripts:
```json
"test": "vitest",
"test:run": "vitest run"
```

**Step 5: Run tests**

Run:
```bash
npm run test:run
```

Expected: All tests pass

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: add people data layer with fuzzy matching"
```

---

## Task 3: AI Integration

**Files:**
- Create: `lib/ai.ts`
- Create: `app/api/ask/route.ts`

**Step 1: Create the AI prompt builder**

Create `lib/ai.ts`:
```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export function buildSystemPrompt(personName: string): string {
  return `You are playing a guessing game. You ARE ${personName}.

Rules you MUST follow:
- Respond in first person as this person would speak
- Keep responses to 1-2 sentences maximum
- NEVER reveal your name or say it directly
- NEVER mention names of close family members that would give you away
- Avoid specific dates, award names, or movie/song titles that make it obvious
- You CAN reference general facts: your profession, era, nationality, broad achievements
- Stay in character - match their personality and speaking style
- If a question would force you to reveal yourself, deflect naturally

Example deflections:
- "I've won a few awards in my time" (not "I won the Oscar for...")
- "I've worked with many talented directors" (not "Spielberg and I...")
- "Music has always been my life" (not "My song X went platinum")

If someone asks your name directly, respond with something like: "Now that would ruin the game, wouldn't it?"

The player is trying to guess who you are. Make it fun but fair.`;
}

export async function askQuestion(
  personName: string,
  question: string,
  previousQA: Array<{ question: string; answer: string }>
): Promise<string> {
  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: buildSystemPrompt(personName) },
  ];

  // Add previous Q&A as context
  for (const qa of previousQA) {
    messages.push({ role: 'user', content: qa.question });
    messages.push({ role: 'assistant', content: qa.answer });
  }

  // Add current question
  messages.push({ role: 'user', content: question });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 150,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || "I'm not sure how to answer that.";
}
```

**Step 2: Create the ask API route**

Create `app/api/ask/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getTodaysPerson } from '@/lib/people';
import { askQuestion } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { question, previousQA = [] } = body;

    if (!question || typeof question !== 'string') {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    if (previousQA.length >= 5) {
      return NextResponse.json(
        { error: 'Maximum questions reached' },
        { status: 400 }
      );
    }

    const person = getTodaysPerson();
    if (!person) {
      return NextResponse.json(
        { error: 'No person configured for today' },
        { status: 404 }
      );
    }

    const answer = await askQuestion(person.name, question, previousQA);

    return NextResponse.json({ answer });
  } catch (error) {
    console.error('Error in /api/ask:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

**Step 3: Test manually**

Run:
```bash
npm run dev
```

Test with curl:
```bash
curl -X POST http://localhost:3000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "Are you alive today?", "previousQA": []}'
```

Expected: JSON response with an in-character answer

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: add AI integration with OpenAI GPT-4o-mini"
```

---

## Task 4: Guess API Route

**Files:**
- Create: `app/api/guess/route.ts`

**Step 1: Create the guess API route**

Create `app/api/guess/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getTodaysPerson, checkGuess, getPuzzleNumber, getCategoryEmoji } from '@/lib/people';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { guess } = body;

    if (!guess || typeof guess !== 'string') {
      return NextResponse.json(
        { error: 'Guess is required' },
        { status: 400 }
      );
    }

    const person = getTodaysPerson();
    if (!person) {
      return NextResponse.json(
        { error: 'No person configured for today' },
        { status: 404 }
      );
    }

    const correct = checkGuess(guess, person);
    const today = new Date().toISOString().split('T')[0];

    return NextResponse.json({
      correct,
      person: {
        name: person.name,
        hint: person.hint,
        category: person.category,
      },
      puzzleNumber: getPuzzleNumber(today),
      categoryEmoji: getCategoryEmoji(person.category),
    });
  } catch (error) {
    console.error('Error in /api/guess:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

**Step 2: Test manually**

Run:
```bash
curl -X POST http://localhost:3000/api/guess \
  -H "Content-Type: application/json" \
  -d '{"guess": "Albert Einstein"}'
```

Expected: `{"correct": true, "person": {...}, "puzzleNumber": 1, ...}`

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add guess validation API route"
```

---

## Task 5: Game State Hook

**Files:**
- Create: `lib/hooks/useGameState.ts`
- Create: `lib/types.ts`

**Step 1: Create types**

Create `lib/types.ts`:
```typescript
export interface QuestionAnswer {
  question: string;
  answer: string;
}

export interface GameState {
  date: string;
  questions: QuestionAnswer[];
  status: 'playing' | 'won' | 'lost';
  guessedIn: number | null;
  personName: string | null;
}

export interface Stats {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  distribution: number[]; // Index 0 = won in 1 question, etc.
}

export const INITIAL_STATS: Stats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0],
};
```

**Step 2: Create the game state hook**

Create `lib/hooks/useGameState.ts`:
```typescript
'use client';

import { useState, useEffect, useCallback } from 'react';
import { GameState, Stats, QuestionAnswer, INITIAL_STATS } from '@/lib/types';

const GAME_STATE_KEY = 'who-is-it-game';
const STATS_KEY = 'who-is-it-stats';

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function loadFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function useGameState() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [stats, setStats] = useState<Stats>(INITIAL_STATS);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize from localStorage
  useEffect(() => {
    const today = getToday();
    const savedGame = loadFromStorage<GameState | null>(GAME_STATE_KEY, null);
    const savedStats = loadFromStorage<Stats>(STATS_KEY, INITIAL_STATS);

    // If saved game is from a different day, start fresh
    if (savedGame && savedGame.date === today) {
      setGameState(savedGame);
    } else {
      setGameState({
        date: today,
        questions: [],
        status: 'playing',
        guessedIn: null,
        personName: null,
      });
    }

    setStats(savedStats);
    setIsLoading(false);
  }, []);

  // Save game state whenever it changes
  useEffect(() => {
    if (gameState && !isLoading) {
      saveToStorage(GAME_STATE_KEY, gameState);
    }
  }, [gameState, isLoading]);

  // Save stats whenever they change
  useEffect(() => {
    if (!isLoading) {
      saveToStorage(STATS_KEY, stats);
    }
  }, [stats, isLoading]);

  const addQuestion = useCallback((qa: QuestionAnswer) => {
    setGameState(prev => {
      if (!prev || prev.status !== 'playing') return prev;
      return {
        ...prev,
        questions: [...prev.questions, qa],
      };
    });
  }, []);

  const makeGuess = useCallback((correct: boolean, personName: string) => {
    setGameState(prev => {
      if (!prev || prev.status !== 'playing') return prev;

      const questionsUsed = prev.questions.length;
      const newStatus = correct ? 'won' : 'lost';

      return {
        ...prev,
        status: newStatus,
        guessedIn: correct ? questionsUsed : null,
        personName,
      };
    });

    // Update stats
    setStats(prev => {
      const newStats = { ...prev };
      newStats.played += 1;

      if (correct) {
        newStats.won += 1;
        newStats.currentStreak += 1;
        newStats.maxStreak = Math.max(newStats.maxStreak, newStats.currentStreak);

        // Update distribution (questions used, 0-indexed)
        const questionsUsed = gameState?.questions.length || 0;
        if (questionsUsed >= 0 && questionsUsed < 5) {
          newStats.distribution[questionsUsed] += 1;
        }
      } else {
        newStats.currentStreak = 0;
      }

      return newStats;
    });
  }, [gameState?.questions.length]);

  const questionsRemaining = gameState ? 5 - gameState.questions.length : 5;
  const canAskQuestion = gameState?.status === 'playing' && questionsRemaining > 0;
  const canGuess = gameState?.status === 'playing';
  const isGameOver = gameState?.status === 'won' || gameState?.status === 'lost';

  return {
    gameState,
    stats,
    isLoading,
    addQuestion,
    makeGuess,
    questionsRemaining,
    canAskQuestion,
    canGuess,
    isGameOver,
  };
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add game state management with localStorage"
```

---

## Task 6: UI Components - Chat Interface

**Files:**
- Create: `components/Chat.tsx`
- Create: `components/QuestionInput.tsx`

**Step 1: Create Chat component**

Create `components/Chat.tsx`:
```typescript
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
```

**Step 2: Create QuestionInput component**

Create `components/QuestionInput.tsx`:
```typescript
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
          disabled={disabled}
          className="w-full mt-3 px-6 py-2 bg-green-500 text-white rounded-full hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          Make a Guess
        </button>
      </div>
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add Chat and QuestionInput components"
```

---

## Task 7: UI Components - Guess Modal & Results

**Files:**
- Create: `components/GuessModal.tsx`
- Create: `components/Results.tsx`

**Step 1: Create GuessModal component**

Create `components/GuessModal.tsx`:
```typescript
'use client';

import { useState, FormEvent } from 'react';

interface GuessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (guess: string) => void;
  isLoading: boolean;
}

export function GuessModal({ isOpen, onClose, onSubmit, isLoading }: GuessModalProps) {
  const [guess, setGuess] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (guess.trim() && !isLoading) {
      onSubmit(guess.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-center">Who do you think it is?</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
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
```

**Step 2: Create Results component**

Create `components/Results.tsx`:
```typescript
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
    const grid = Array(5)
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
      } catch {
        // User cancelled or error, fall back to clipboard
        await navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
      }
    } else {
      await navigator.clipboard.writeText(text);
      alert('Copied to clipboard!');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md text-center">
        {/* Result */}
        <div className="text-4xl mb-2">{won ? '🎉' : '😔'}</div>
        <h2 className="text-xl font-bold mb-2">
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
```

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: add GuessModal and Results components"
```

---

## Task 8: Main Game Page

**Files:**
- Modify: `app/page.tsx`
- Create: `app/api/today/route.ts`

**Step 1: Create today API route (for hint)**

Create `app/api/today/route.ts`:
```typescript
import { NextResponse } from 'next/server';
import { getTodaysPerson, getPuzzleNumber, getCategoryEmoji } from '@/lib/people';

export async function GET() {
  const person = getTodaysPerson();

  if (!person) {
    return NextResponse.json(
      { error: 'No person configured for today' },
      { status: 404 }
    );
  }

  const today = new Date().toISOString().split('T')[0];

  return NextResponse.json({
    hint: person.hint,
    category: person.category,
    categoryEmoji: getCategoryEmoji(person.category),
    puzzleNumber: getPuzzleNumber(today),
  });
}
```

**Step 2: Update main page**

Replace `app/page.tsx`:
```typescript
'use client';

import { useState, useEffect } from 'react';
import { useGameState } from '@/lib/hooks/useGameState';
import { Chat } from '@/components/Chat';
import { QuestionInput } from '@/components/QuestionInput';
import { GuessModal } from '@/components/GuessModal';
import { Results } from '@/components/Results';

interface TodayData {
  hint: string;
  category: string;
  categoryEmoji: string;
  puzzleNumber: number;
}

export default function Home() {
  const {
    gameState,
    stats,
    isLoading: isGameLoading,
    addQuestion,
    makeGuess,
    questionsRemaining,
    canAskQuestion,
    canGuess,
    isGameOver,
  } = useGameState();

  const [todayData, setTodayData] = useState<TodayData | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [isGuessing, setIsGuessing] = useState(false);
  const [showGuessModal, setShowGuessModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch today's hint
  useEffect(() => {
    fetch('/api/today')
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setTodayData(data);
        }
      })
      .catch(() => setError('Failed to load today\'s puzzle'));
  }, []);

  const handleAskQuestion = async (question: string) => {
    if (!canAskQuestion || isAsking) return;

    setIsAsking(true);
    setError(null);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          previousQA: gameState?.questions || [],
        }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        addQuestion({ question, answer: data.answer });
      }
    } catch {
      setError('Failed to get answer. Please try again.');
    } finally {
      setIsAsking(false);
    }
  };

  const handleSubmitGuess = async (guess: string) => {
    if (!canGuess || isGuessing) return;

    setIsGuessing(true);
    setError(null);

    try {
      const response = await fetch('/api/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess }),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        makeGuess(data.correct, data.person.name);
        setShowGuessModal(false);
        // Update todayData with response data for Results
        if (todayData) {
          setTodayData({
            ...todayData,
            categoryEmoji: data.categoryEmoji,
            puzzleNumber: data.puzzleNumber,
          });
        }
      }
    } catch {
      setError('Failed to check guess. Please try again.');
    } finally {
      setIsGuessing(false);
    }
  };

  if (isGameLoading || !todayData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error && !gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-2xl font-bold text-center">Who Is It?</h1>
        <p className="text-center text-gray-500 text-sm">
          #{todayData.puzzleNumber} {todayData.categoryEmoji}
        </p>
      </header>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto">
        <Chat
          questions={gameState?.questions || []}
          hint={todayData.hint}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="p-2 bg-red-100 text-red-700 text-center text-sm">
          {error}
        </div>
      )}

      {/* Input area */}
      {!isGameOver && (
        <QuestionInput
          onSubmit={handleAskQuestion}
          onGuess={() => setShowGuessModal(true)}
          disabled={!canAskQuestion}
          questionsRemaining={questionsRemaining}
          isLoading={isAsking}
        />
      )}

      {/* Guess modal */}
      <GuessModal
        isOpen={showGuessModal}
        onClose={() => setShowGuessModal(false)}
        onSubmit={handleSubmitGuess}
        isLoading={isGuessing}
      />

      {/* Results */}
      {isGameOver && gameState && (
        <Results
          won={gameState.status === 'won'}
          personName={gameState.personName || ''}
          questionsUsed={gameState.questions.length}
          puzzleNumber={todayData.puzzleNumber}
          categoryEmoji={todayData.categoryEmoji}
          stats={stats}
        />
      )}
    </main>
  );
}
```

**Step 3: Test the full game**

Run:
```bash
npm run dev
```

Open http://localhost:3000 and play through a full game.

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: wire up main game page with all components"
```

---

## Task 9: Polish & Styling

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

**Step 1: Update global styles**

Replace `app/globals.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  height: 100%;
}

body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #d1d5db;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
```

**Step 2: Update layout with metadata**

Replace `app/layout.tsx`:
```typescript
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Who Is It? - Daily Celebrity Guessing Game',
  description: 'Can you guess the mystery person in just 5 questions? A new challenge every day!',
  openGraph: {
    title: 'Who Is It?',
    description: 'Daily celebrity guessing game - 5 questions to guess who the AI is pretending to be!',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

**Step 3: Commit**

```bash
git add -A
git commit -m "chore: polish styling and add metadata"
```

---

## Task 10: Final Testing & Deployment Prep

**Files:**
- Modify: `package.json` (verify scripts)
- Create: `vercel.json` (optional)

**Step 1: Run full test suite**

Run:
```bash
npm run test:run
```

Expected: All tests pass

**Step 2: Run build**

Run:
```bash
npm run build
```

Expected: Build succeeds with no errors

**Step 3: Run production locally**

Run:
```bash
npm run start
```

Test the full game flow at http://localhost:3000

**Step 4: Commit any final fixes**

```bash
git add -A
git commit -m "chore: final testing and build verification"
```

**Step 5: Deploy to Vercel**

Run:
```bash
npx vercel
```

Follow prompts to link/create project. Add `OPENAI_API_KEY` in Vercel dashboard under Environment Variables.

---

## Summary

You now have a working "Who Is It?" game with:
- Daily mystery person from JSON config
- AI roleplay via GPT-4o-mini
- 5-question limit with guess mechanic
- Local storage for stats and streaks
- Shareable emoji results
- Mobile-responsive design
- Ready for Vercel deployment

**Next steps after launch:**
- Monitor API costs
- Test AI responses with various celebrities
- Add more people to the schedule
- Gather feedback and iterate
