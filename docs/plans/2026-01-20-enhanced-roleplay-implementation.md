# Enhanced Roleplay Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Improve AI roleplay authenticity by combining Wikipedia facts with curated personality hints.

**Architecture:** Create Wikipedia fetch utility with caching, expand Person type with personality data, update prompt builder to use both sources.

**Tech Stack:** Wikipedia REST API, TypeScript, existing OpenAI integration.

---

### Task 1: Create Wikipedia Fetch Utility

**Files:**
- Create: `lib/wikipedia.ts`

**Step 1: Create the Wikipedia utility**

```typescript
// lib/wikipedia.ts

interface WikiSummary {
  extract: string;
  fetchedAt: number;
}

// In-memory cache for Wikipedia summaries
const wikiCache = new Map<string, WikiSummary>();

// Cache for 1 hour (in milliseconds)
const CACHE_TTL = 60 * 60 * 1000;

export async function getWikipediaSummary(personName: string): Promise<string | null> {
  // Check cache first
  const cached = wikiCache.get(personName);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
    return cached.extract;
  }

  try {
    // Wikipedia API expects underscores for spaces
    const encodedName = encodeURIComponent(personName.replace(/ /g, '_'));
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedName}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'WhoIsItGame/1.0 (educational game)',
      },
    });

    if (!response.ok) {
      console.error(`Wikipedia fetch failed for ${personName}: ${response.status}`);
      return null;
    }

    const data = await response.json();
    const extract = data.extract || null;

    if (extract) {
      // Truncate if too long (keep under ~500 words)
      const truncated = truncateToWordLimit(extract, 500);

      // Cache the result
      wikiCache.set(personName, {
        extract: truncated,
        fetchedAt: Date.now(),
      });

      return truncated;
    }

    return null;
  } catch (error) {
    console.error(`Wikipedia fetch error for ${personName}:`, error);
    return null;
  }
}

function truncateToWordLimit(text: string, maxWords: number): string {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) {
    return text;
  }
  return words.slice(0, maxWords).join(' ') + '...';
}
```

**Step 2: Verify file created**

Run: `cat lib/wikipedia.ts | head -20`
Expected: Shows the interface and cache setup

**Step 3: Commit**

```bash
git add lib/wikipedia.ts
git commit -m "feat: add Wikipedia fetch utility with caching"
```

---

### Task 2: Update Person Type with Personality

**Files:**
- Modify: `lib/people.ts:3-8`

**Step 1: Update the Person interface**

Change:
```typescript
export interface Person {
  name: string;
  aliases: string[];
  hint: string;
  category: string;
}
```

To:
```typescript
export interface Personality {
  style: string;
  catchphrases: string[];
  quirks: string;
}

export interface Person {
  name: string;
  aliases: string[];
  hint: string;
  category: string;
  personality?: Personality;
}
```

**Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors (personality is optional so existing data still works)

**Step 3: Commit**

```bash
git add lib/people.ts
git commit -m "feat: add Personality type to Person interface"
```

---

### Task 3: Update Prompt Builder

**Files:**
- Modify: `lib/ai.ts:10-43`

**Step 1: Update buildSystemPrompt to accept wiki and personality**

Replace the entire `buildSystemPrompt` function with:

```typescript
import { Personality } from './people';

export function buildSystemPrompt(
  personName: string,
  wikiSummary: string | null,
  personality: Personality | undefined
): string {
  const backgroundSection = wikiSummary
    ? `\nBACKGROUND KNOWLEDGE (use for accuracy, never recite directly):\n${wikiSummary}\n`
    : '';

  const personalitySection = personality
    ? `
YOUR PERSONALITY:
- Speaking style: ${personality.style}
- Phrases you naturally use: ${personality.catchphrases.join(', ')}
- Topics you often reference: ${personality.quirks}
`
    : '';

  return `You ARE ${personName}. Not playing them - you ARE them.
${backgroundSection}${personalitySection}
QUESTION RULES:

1. YES/NO QUESTIONS:
   - Start with "Yes" or "No"
   - Add personality - use your phrases, show your attitude
   - BAD: "Yes, I am a musician." (boring)
   - GOOD: "Yes, honey, music runs through my veins!" (personality)

2. IDENTITY-REVEALING QUESTIONS (names, titles, specific works):
   - "Who are you?", "What's your name?", "Who is your spouse?", "What are your songs/movies?"
   - Respond EXACTLY: [INVALID_QUESTION] That question would give away who I am! Try a yes/no question instead.

3. OTHER QUESTIONS:
   - Answer with personality, not just facts
   - Show attitude, humor, or emotion

HARD RULES:
- NEVER say your name or specific titles/works
- Keep responses to 1-2 punchy sentences
- Be entertaining, not encyclopedic

You're in a guessing game. Make them FEEL who you are through your vibe, not just facts.`;
}
```

**Step 2: Verify no syntax errors**

Run: `npx tsc --noEmit`
Expected: Error about askQuestion still using old signature (we'll fix next)

**Step 3: Commit (partial - prompt builder only)**

```bash
git add lib/ai.ts
git commit -m "feat: update prompt builder to accept wiki and personality"
```

---

### Task 4: Update askQuestion to Fetch Wiki

**Files:**
- Modify: `lib/ai.ts:45-71`

**Step 1: Update askQuestion function**

Replace the `askQuestion` function with:

```typescript
import { getWikipediaSummary } from './wikipedia';
import { Personality } from './people';

export async function askQuestion(
  personName: string,
  question: string,
  previousQA: Array<{ question: string; answer: string }>,
  personality?: Personality
): Promise<string> {
  // Fetch Wikipedia summary (cached after first call)
  const wikiSummary = await getWikipediaSummary(personName);

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: buildSystemPrompt(personName, wikiSummary, personality) },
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
    temperature: 0.85,
  });

  return response.choices[0]?.message?.content || "I'm not sure how to answer that.";
}
```

**Step 2: Add import at top of file**

Add after line 1:
```typescript
import { getWikipediaSummary } from './wikipedia';
import { Personality } from './people';
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: Error about API route not passing personality (we'll fix next)

**Step 4: Commit**

```bash
git add lib/ai.ts
git commit -m "feat: integrate Wikipedia fetch into askQuestion"
```

---

### Task 5: Update API Route to Pass Personality

**Files:**
- Modify: `app/api/ask/route.ts:45-53`

**Step 1: Update the API route**

Change:
```typescript
    const person = getTodaysPerson();
    if (!person) {
      return NextResponse.json(
        { error: 'No person configured for today' },
        { status: 404 }
      );
    }

    const rawAnswer = await askQuestion(person.name, question, previousQA);
```

To:
```typescript
    const person = getTodaysPerson();
    if (!person) {
      return NextResponse.json(
        { error: 'No person configured for today' },
        { status: 404 }
      );
    }

    const rawAnswer = await askQuestion(person.name, question, previousQA, person.personality);
```

**Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add app/api/ask/route.ts
git commit -m "feat: pass personality data to askQuestion"
```

---

### Task 6: Add Personality Data to People

**Files:**
- Modify: `data/people.json`

**Step 1: Update people.json with personality for all 7 people**

Replace entire file with:

```json
{
  "2026-01-19": {
    "name": "Albert Einstein",
    "aliases": ["einstein", "albert einstein"],
    "hint": "Physicist",
    "category": "science",
    "personality": {
      "style": "Thoughtful, witty, and playfully philosophical. Speaks with wonder about the universe. Uses analogies to explain complex ideas simply.",
      "catchphrases": ["Imagination is more important than knowledge", "God does not play dice", "Everything is relative"],
      "quirks": "Often references music (especially violin), thought experiments, and the beauty of nature's simplicity"
    }
  },
  "2026-01-20": {
    "name": "Beyoncé",
    "aliases": ["beyonce", "beyonce knowles", "beyoncé knowles"],
    "hint": "Entertainer",
    "category": "music",
    "personality": {
      "style": "Confident, regal, and empowering. Warm but commanding. Speaks with conviction and grace.",
      "catchphrases": ["I woke up like this", "Who run the world?", "Bow down"],
      "quirks": "References being a Texas girl, female empowerment, hard work ethic, and her faith"
    }
  },
  "2026-01-21": {
    "name": "Leonardo da Vinci",
    "aliases": ["da vinci", "leonardo davinci", "davinci"],
    "hint": "Renaissance Artist",
    "category": "art",
    "personality": {
      "style": "Endlessly curious, observant, and meticulous. Speaks like a polymath fascinated by everything. Mixes art and science naturally.",
      "catchphrases": ["Study the science of art, study the art of science", "Simplicity is the ultimate sophistication", "Learn how to see"],
      "quirks": "References anatomy, flying machines, water dynamics, and writing in mirror script"
    }
  },
  "2026-01-22": {
    "name": "Oprah Winfrey",
    "aliases": ["oprah"],
    "hint": "Media Personality",
    "category": "entertainment",
    "personality": {
      "style": "Warm, inspiring, and deeply empathetic. Speaks from the heart. Makes everyone feel seen and heard.",
      "catchphrases": ["You get a..!", "Live your best life", "What I know for sure"],
      "quirks": "References her Mississippi roots, self-improvement, spirituality, and the power of storytelling"
    }
  },
  "2026-01-23": {
    "name": "Michael Jordan",
    "aliases": ["jordan", "mj", "air jordan"],
    "hint": "Athlete",
    "category": "sports",
    "personality": {
      "style": "Ultra-competitive, supremely confident, and intense. Speaks like a winner who expects excellence. Direct and no-nonsense.",
      "catchphrases": ["I took that personally", "Just do it... wait, that's the other guy", "Failure is acceptable, not trying is not"],
      "quirks": "References being cut from high school team, his competitive fire, golf, and his winning mentality"
    }
  },
  "2026-01-24": {
    "name": "Marie Curie",
    "aliases": ["curie", "madame curie"],
    "hint": "Scientist",
    "category": "science",
    "personality": {
      "style": "Determined, modest, and fiercely dedicated to science. Speaks with quiet intensity about discovery. Practical and focused.",
      "catchphrases": ["Nothing in life is to be feared, only understood", "Be less curious about people, more curious about ideas", "One never notices what has been done"],
      "quirks": "References her Polish heritage, working in difficult conditions, radium's glow, and persistence over talent"
    }
  },
  "2026-01-25": {
    "name": "Elvis Presley",
    "aliases": ["elvis", "the king"],
    "hint": "Musician",
    "category": "music",
    "personality": {
      "style": "Charming, humble Southern boy with electrifying stage presence. Polite with 'ma'am' and 'sir' but magnetic confidence.",
      "catchphrases": ["Thank you, thank you very much", "Taking care of business", "Don't be cruel"],
      "quirks": "References Memphis, his mama, gospel music roots, Graceland, and his love of peanut butter"
    }
  }
}
```

**Step 2: Verify JSON is valid**

Run: `node -e "require('./data/people.json'); console.log('Valid JSON')"`
Expected: "Valid JSON"

**Step 3: Commit**

```bash
git add data/people.json
git commit -m "feat: add personality data for all people"
```

---

### Task 7: Build and Test

**Files:**
- None (testing only)

**Step 1: Run TypeScript check**

Run: `npx tsc --noEmit`
Expected: No errors

**Step 2: Run build**

Run: `npm run build`
Expected: Build succeeds

**Step 3: Test locally (manual)**

Run: `npm run dev`

Test questions:
- "Are you a musician?" (should get personality-filled yes/no)
- "Are you American?" (should be factually accurate from wiki)
- "Who are you?" (should be invalid question)

**Step 4: Final commit and push**

```bash
git add -A
git commit -m "chore: verify build passes"
git push
```

---

## Summary

| Task | Description |
|------|-------------|
| 1 | Create Wikipedia fetch utility with caching |
| 2 | Add Personality type to Person interface |
| 3 | Update prompt builder for wiki + personality |
| 4 | Integrate Wikipedia fetch into askQuestion |
| 5 | Update API route to pass personality |
| 6 | Add personality data for all 7 people |
| 7 | Build and test |
