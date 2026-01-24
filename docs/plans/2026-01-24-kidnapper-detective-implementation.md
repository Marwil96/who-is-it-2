# Kidnapper Detective Redesign - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the "Who Is It?" game from celebrity roleplay to a kidnapper/detective interrogation with an evidence board UI.

**Architecture:** Split-pane layout with evidence board (left) and interrogation chat (right). AI responds as kidnapper and extracts structured clues that pin to the board. Dark noir theme throughout.

**Tech Stack:** Next.js 14, React, Tailwind CSS, OpenAI GPT-4o-mini

---

## Task 1: Update Types for Clue System

**Files:**
- Modify: `lib/types.ts`

**Step 1: Add Clue type**

Add to `lib/types.ts`:

```typescript
export type ClueType = 'nationality' | 'era' | 'profession' | 'fact' | 'trait';

export interface Clue {
  type: ClueType;
  text: string;
  icon: string;
}

export interface QuestionAnswer {
  question: string;
  answer: string;
  valid: boolean;
  clue?: Clue; // New field for extracted clue
}
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds (no type errors)

**Step 3: Commit**

```bash
git add lib/types.ts
git commit -m "feat: add Clue type for evidence board system"
```

---

## Task 2: Update People Data Model

**Files:**
- Modify: `lib/people.ts`
- Modify: `data/people.json`

**Step 1: Update Person interface**

In `lib/people.ts`, simplify Person interface:

```typescript
export interface Person {
  name: string;
  aliases: string[];
  category: string;
  imageUrl?: string; // New field
  // Remove: hint, personality (kidnapper handles personality now)
}
```

**Step 2: Update people.json**

Replace content with simplified structure:

```json
{
  "2026-01-24": {
    "name": "Marie Curie",
    "aliases": ["curie", "madame curie"],
    "category": "Scientist",
    "imageUrl": "/victims/marie-curie.jpg"
  },
  "2026-01-25": {
    "name": "Elvis Presley",
    "aliases": ["elvis", "the king"],
    "category": "Musician",
    "imageUrl": "/victims/elvis-presley.jpg"
  },
  "2026-01-26": {
    "name": "Leonardo da Vinci",
    "aliases": ["da vinci", "leonardo davinci", "davinci"],
    "category": "Artist",
    "imageUrl": "/victims/leonardo-da-vinci.jpg"
  },
  "2026-01-27": {
    "name": "Oprah Winfrey",
    "aliases": ["oprah"],
    "category": "Media Personality",
    "imageUrl": "/victims/oprah-winfrey.jpg"
  },
  "2026-01-28": {
    "name": "Albert Einstein",
    "aliases": ["einstein", "albert einstein"],
    "category": "Physicist",
    "imageUrl": "/victims/albert-einstein.jpg"
  },
  "2026-01-29": {
    "name": "Beyoncé",
    "aliases": ["beyonce", "beyonce knowles", "beyoncé knowles"],
    "category": "Entertainer",
    "imageUrl": "/victims/beyonce.jpg"
  },
  "2026-01-30": {
    "name": "Michael Jordan",
    "aliases": ["jordan", "mj", "air jordan"],
    "category": "Athlete",
    "imageUrl": "/victims/michael-jordan.jpg"
  }
}
```

**Step 3: Update lib/people.ts to remove personality import**

Remove the `Personality` interface and update functions:

```typescript
import peopleData from '@/data/people.json';

export interface Person {
  name: string;
  aliases: string[];
  category: string;
  imageUrl?: string;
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
  const launchDate = new Date('2026-01-19');
  const currentDate = new Date(date);
  const diffTime = currentDate.getTime() - launchDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}

export function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    Scientist: '🔬',
    Physicist: '🔬',
    Musician: '🎤',
    Artist: '🎨',
    Entertainer: '🎭',
    'Media Personality': '🎭',
    Athlete: '⚽',
  };
  return emojiMap[category] || '🔍';
}
```

**Step 4: Update tests**

Update `lib/people.test.ts` to remove personality-related tests and update for new structure.

**Step 5: Run tests**

Run: `npm test -- --run`
Expected: All tests pass

**Step 6: Commit**

```bash
git add lib/people.ts data/people.json lib/people.test.ts
git commit -m "feat: simplify data model for kidnapper theme"
```

---

## Task 3: Create Kidnapper AI Prompt

**Files:**
- Modify: `lib/ai.ts`

**Step 1: Rewrite buildSystemPrompt for kidnapper**

Replace entire `lib/ai.ts`:

```typescript
import OpenAI from 'openai';
import { Clue } from './types';
import { getWikipediaSummary } from './wikipedia';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is not set');
}

const openai = new OpenAI({ apiKey });

export interface AskResponse {
  message: string;
  clue: Clue;
}

export function buildSystemPrompt(victimName: string, wikiSummary: string | null): string {
  const backgroundSection = wikiSummary
    ? `\nVICTIM BACKGROUND (use for accuracy, never reveal directly):\n${wikiSummary}\n`
    : '';

  return `You are a kidnapper playing a game with a detective. You have kidnapped ${victimName}.
${backgroundSection}
YOUR PERSONALITY:
- Playful trickster who enjoys the cat-and-mouse game
- Confident, smug, always one step ahead
- You WANT them to guess eventually - it's more fun that way
- Threatening undertones but keep it fun, not cruel
- Use phrases like "Tick tock, detective" when they're wrong

RULES:
- NEVER say the victim's name directly
- NEVER mention names of family members that would give it away
- Avoid specific titles of works (songs, movies, books) that make it obvious
- You CAN hint at: profession, era, nationality, general achievements, personality
- Keep responses to 1-2 sentences
- If they ask something that would reveal the answer, deflect playfully

IDENTITY-REVEALING QUESTIONS:
If asked directly for names, specific works, or anything that would immediately reveal identity, respond with:
[INVALID_QUESTION] Now that would ruin our little game, wouldn't it? Try asking something more... investigative.

RESPONSE FORMAT:
You MUST respond with valid JSON in this exact format:
{
  "message": "Your in-character response here",
  "clue": {
    "type": "nationality|era|profession|fact|trait",
    "text": "Short clue text for evidence board (2-5 words)",
    "icon": "single relevant emoji"
  }
}

CLUE TYPES:
- nationality: Where they're from (e.g., "Polish-born", "American")
- era: Time period (e.g., "Died ~100 years ago", "Born 1940s")
- profession: What they did (e.g., "Scientist", "Performer")
- fact: Notable achievement (e.g., "Won major awards", "Changed history")
- trait: Personality/characteristic (e.g., "Fiercely determined", "Showman")

Extract ONE clue per response based on what you revealed.`;
}

export async function askQuestion(
  victimName: string,
  question: string,
  previousQA: Array<{ question: string; answer: string }>
): Promise<AskResponse> {
  const wikiSummary = await getWikipediaSummary(victimName);

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: buildSystemPrompt(victimName, wikiSummary) },
  ];

  for (const qa of previousQA) {
    messages.push({ role: 'user', content: qa.question });
    messages.push({ role: 'assistant', content: qa.answer });
  }

  messages.push({ role: 'user', content: question });

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 200,
    temperature: 0.85,
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content || '';

  try {
    const parsed = JSON.parse(content) as AskResponse;
    return {
      message: parsed.message || "I'm not sure how to answer that.",
      clue: parsed.clue || { type: 'fact', text: 'Unknown', icon: '❓' },
    };
  } catch {
    // Fallback if JSON parsing fails
    return {
      message: content || "I'm not sure how to answer that.",
      clue: { type: 'fact', text: 'Unknown', icon: '❓' },
    };
  }
}
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add lib/ai.ts
git commit -m "feat: rewrite AI prompt for kidnapper character with clue extraction"
```

---

## Task 4: Update Ask API Route

**Files:**
- Modify: `app/api/ask/route.ts`

**Step 1: Update route to return clue**

Replace `app/api/ask/route.ts`:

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

    const MAX_QUESTION_LENGTH = 500;
    if (question.length > MAX_QUESTION_LENGTH) {
      return NextResponse.json(
        { error: `Question must be ${MAX_QUESTION_LENGTH} characters or less` },
        { status: 400 }
      );
    }

    if (!Array.isArray(previousQA) ||
        !previousQA.every(qa =>
          typeof qa === 'object' &&
          qa !== null &&
          typeof qa.question === 'string' &&
          typeof qa.answer === 'string'
        )) {
      return NextResponse.json(
        { error: 'Invalid previousQA format' },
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

    const response = await askQuestion(person.name, question, previousQA);

    // Check if the AI marked this as an invalid question
    const INVALID_PREFIX = '[INVALID_QUESTION]';
    const isInvalid = response.message.startsWith(INVALID_PREFIX);

    const answer = isInvalid
      ? response.message.slice(INVALID_PREFIX.length).trim()
      : response.message;

    return NextResponse.json({
      answer,
      valid: !isInvalid,
      clue: isInvalid ? null : response.clue,
    });
  } catch (error) {
    console.error('Error in /api/ask:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add app/api/ask/route.ts
git commit -m "feat: update ask API to return extracted clues"
```

---

## Task 5: Update Today API Route

**Files:**
- Modify: `app/api/today/route.ts`

**Step 1: Update to use new data model**

```typescript
import { NextResponse } from 'next/server';
import { getTodaysPerson, getPuzzleNumber, getCategoryEmoji } from '@/lib/people';

export async function GET() {
  const today = new Date().toISOString().split('T')[0];
  const person = getTodaysPerson();

  if (!person) {
    return NextResponse.json(
      { error: 'No puzzle configured for today' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    category: person.category,
    categoryEmoji: getCategoryEmoji(person.category),
    puzzleNumber: getPuzzleNumber(today),
  });
}
```

**Step 2: Commit**

```bash
git add app/api/today/route.ts
git commit -m "feat: update today API for new data model"
```

---

## Task 6: Create Evidence Board Component

**Files:**
- Create: `components/EvidenceBoard.tsx`

**Step 1: Create the component**

Create `components/EvidenceBoard.tsx`:

```typescript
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
    <div className="h-full bg-amber-100 p-4 overflow-y-auto" style={{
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
          <div className="bg-white p-2 shadow-lg rotate-1 border-4 border-white">
            <div className={`w-32 h-40 flex items-center justify-center transition-all duration-700 ${
              isRevealed ? 'bg-gray-200' : 'bg-gray-800'
            }`}>
              {isRevealed && imageUrl ? (
                <img
                  src={imageUrl}
                  alt={personName || 'Victim'}
                  className="w-full h-full object-cover"
                />
              ) : isRevealed && !imageUrl ? (
                <span className="text-gray-600 text-sm text-center px-2">{personName}</span>
              ) : (
                <span className="text-gray-500 text-4xl">?</span>
              )}
            </div>
            {isRevealed && personName && (
              <div className="text-center mt-2 font-bold text-gray-800 text-sm">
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
          <div className="text-amber-700 text-sm italic text-center py-4">
            No evidence collected yet...
          </div>
        ) : (
          clues.map((clue, index) => (
            <ClueCard key={index} clue={clue} index={index} />
          ))
        )}
      </div>

      {/* Red string decoration */}
      {clues.length > 0 && (
        <svg className="absolute inset-0 pointer-events-none opacity-30" style={{ zIndex: 0 }}>
          <line x1="50%" y1="200" x2="30%" y2="350" stroke="#dc2626" strokeWidth="1" />
        </svg>
      )}
    </div>
  );
}

function ClueCard({ clue, index }: { clue: Clue; index: number }) {
  const rotations = ['-rotate-1', 'rotate-1', '-rotate-2', 'rotate-2', 'rotate-0'];
  const rotation = rotations[index % rotations.length];

  return (
    <div className={`relative ${rotation}`}>
      {/* Push pin */}
      <div className="absolute -top-1 left-3 w-2.5 h-2.5 bg-red-500 rounded-full shadow-sm z-10" />

      {/* Clue note */}
      <div className="bg-white border border-gray-200 px-3 py-2 shadow-sm">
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
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add components/EvidenceBoard.tsx
git commit -m "feat: add EvidenceBoard component with corkboard styling"
```

---

## Task 7: Redesign Chat Component

**Files:**
- Modify: `components/Chat.tsx`

**Step 1: Rewrite Chat for interrogation theme**

Replace `components/Chat.tsx`:

```typescript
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
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add components/Chat.tsx
git commit -m "feat: redesign Chat component for interrogation theme"
```

---

## Task 8: Redesign QuestionInput Component

**Files:**
- Modify: `components/QuestionInput.tsx`

**Step 1: Restyle for dark theme**

Replace `components/QuestionInput.tsx`:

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
          className="flex-1 px-4 py-2 bg-gray-900 border border-gray-600 text-gray-100 rounded font-mono text-sm placeholder-gray-500 focus:outline-none focus:border-green-500 disabled:opacity-50"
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
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add components/QuestionInput.tsx
git commit -m "feat: redesign QuestionInput for dark interrogation theme"
```

---

## Task 9: Redesign GuessModal Component

**Files:**
- Modify: `components/GuessModal.tsx`

**Step 1: Restyle as Case File**

Replace `components/GuessModal.tsx`:

```typescript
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
            className="w-full px-4 py-3 bg-gray-900 border border-gray-600 text-gray-100 rounded font-mono placeholder-gray-500 focus:outline-none focus:border-amber-500 mb-4"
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
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add components/GuessModal.tsx
git commit -m "feat: redesign GuessModal as Case File accusation"
```

---

## Task 10: Redesign Results Component

**Files:**
- Modify: `components/Results.tsx`

**Step 1: Restyle for detective theme**

Replace `components/Results.tsx`:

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
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add components/Results.tsx
git commit -m "feat: redesign Results for detective case file theme"
```

---

## Task 11: Update Main Page Layout

**Files:**
- Modify: `app/page.tsx`

**Step 1: Implement split layout**

Replace `app/page.tsx`:

```typescript
'use client';

import { useState, useEffect } from 'react';
import { useGameState } from '@/lib/hooks/useGameState';
import { Chat } from '@/components/Chat';
import { QuestionInput } from '@/components/QuestionInput';
import { GuessModal } from '@/components/GuessModal';
import { Results } from '@/components/Results';
import { EvidenceBoard } from '@/components/EvidenceBoard';
import { Clue } from '@/lib/types';

interface TodayData {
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
  const [wrongGuessShake, setWrongGuessShake] = useState(false);

  // Fetch today's data
  useEffect(() => {
    fetch('/api/today')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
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

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        addQuestion({
          question,
          answer: data.answer,
          valid: data.valid !== false,
          clue: data.clue || undefined,
        });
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

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        if (!data.correct) {
          // Wrong guess - trigger shake effect
          setWrongGuessShake(true);
          setTimeout(() => setWrongGuessShake(false), 500);
        }
        makeGuess(data.correct, data.person.name);
        setShowGuessModal(false);
      }
    } catch {
      setError('Failed to check guess. Please try again.');
    } finally {
      setIsGuessing(false);
    }
  };

  // Extract clues from questions
  const clues: Clue[] = (gameState?.questions || [])
    .filter(q => q.valid && q.clue)
    .map(q => q.clue as Clue);

  if (isGameLoading || !todayData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-gray-500 font-mono">Loading case files...</div>
      </div>
    );
  }

  if (error && !gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-red-500 font-mono">{error}</div>
      </div>
    );
  }

  return (
    <main className={`min-h-screen flex flex-col bg-gray-900 ${wrongGuessShake ? 'animate-shake' : ''}`}>
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 p-4">
        <h1 className="text-xl font-bold text-center text-gray-100 font-mono uppercase tracking-wider">
          Who Is It?
        </h1>
        <p className="text-center text-gray-400 text-sm font-mono">
          🔍 Case #{todayData.puzzleNumber}
        </p>
      </header>

      {/* Main content - split layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Evidence Board - left side on desktop, collapsible on mobile */}
        <div className="lg:w-80 lg:flex-shrink-0 h-48 lg:h-auto overflow-hidden border-b lg:border-b-0 lg:border-r border-gray-700">
          <EvidenceBoard
            clues={clues}
            category={todayData.category}
            personName={gameState?.personName || null}
            isRevealed={isGameOver}
          />
        </div>

        {/* Chat area - right side */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <Chat questions={gameState?.questions || []} />
          </div>

          {/* Error message */}
          {error && (
            <div className="p-2 bg-red-900/50 text-red-400 text-center text-sm font-mono">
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
        </div>
      </div>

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
          questionsUsed={gameState.questions.filter(q => q.valid).length}
          puzzleNumber={todayData.puzzleNumber}
          categoryEmoji={todayData.categoryEmoji}
          stats={stats}
        />
      )}

      {/* Shake animation styles */}
      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </main>
  );
}
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: implement split layout with evidence board"
```

---

## Task 12: Update useGameState Hook

**Files:**
- Modify: `lib/hooks/useGameState.ts`

**Step 1: Update question limit to 5**

Change line 155 from:

```typescript
const questionsRemaining = 10 - validQuestions;
```

To:

```typescript
const questionsRemaining = 5 - validQuestions;
```

**Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Run tests**

Run: `npm test -- --run`
Expected: All tests pass

**Step 4: Commit**

```bash
git add lib/hooks/useGameState.ts
git commit -m "feat: update question limit to 5"
```

---

## Task 13: Add Placeholder Victim Images

**Files:**
- Create: `public/victims/.gitkeep`

**Step 1: Create victims directory**

```bash
mkdir -p public/victims
touch public/victims/.gitkeep
```

**Step 2: Commit**

```bash
git add public/victims/.gitkeep
git commit -m "chore: add victims image directory"
```

---

## Task 14: Final Integration Test

**Step 1: Build the application**

Run: `npm run build`
Expected: Build succeeds with no errors

**Step 2: Start dev server and manual test**

Run: `npm run dev`

Test checklist:
- [ ] Page loads with split layout
- [ ] Evidence board shows category
- [ ] Asking a question returns response with clue
- [ ] Clue appears on evidence board
- [ ] Wrong guess triggers shake effect
- [ ] Correct guess reveals victim
- [ ] Share text has new format

**Step 3: Final commit**

```bash
git add -A
git commit -m "feat: complete kidnapper detective redesign"
```

---

## Summary

This plan transforms the game from celebrity roleplay to kidnapper/detective interrogation:

1. **Tasks 1-5**: Backend changes (types, data model, AI prompt, API routes)
2. **Tasks 6-10**: Component redesigns (EvidenceBoard, Chat, QuestionInput, GuessModal, Results)
3. **Task 11**: Main page split layout
4. **Tasks 12-14**: Final adjustments and testing

Total: ~14 tasks, each 2-5 minutes
