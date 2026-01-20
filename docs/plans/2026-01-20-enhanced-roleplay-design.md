# Enhanced Roleplay Design

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make the AI feel more authentically like the person by combining Wikipedia facts with curated personality hints.

**Architecture:** Fetch Wikipedia summary for factual accuracy, combine with manual personality data (style, catchphrases, quirks) for authentic voice.

**Tech Stack:** Wikipedia REST API, existing OpenAI integration, in-memory caching.

---

## Problem

Current roleplay feels generic because:
- AI only receives the person's name
- Responses could be anyone, not distinctly THAT person
- Wrong vibe/tone, missing catchphrases
- Sometimes factually incorrect

## Solution

Combine two data sources in the prompt:

1. **Wikipedia summary** - Automatic facts about career, life, achievements
2. **Personality hints** - Manual curation of voice/vibe per person

## Data Structure

Expand `people.json` with personality block:

```json
{
  "2026-01-20": {
    "name": "Beyoncé",
    "aliases": ["Beyonce", "Beyonce Knowles", "Queen Bey"],
    "hint": "Entertainer",
    "category": "music",
    "personality": {
      "style": "Confident, regal, empowering. Speaks with warmth but authority.",
      "catchphrases": ["I woke up like this", "Who run the world?", "Put a ring on it"],
      "quirks": "Often references being a Texas girl, her faith, and female empowerment"
    }
  }
}
```

Fields:
- **style**: 1-2 sentences on how they speak
- **catchphrases**: 2-4 famous phrases to sprinkle in
- **quirks**: Topics or themes they often reference

## Wikipedia Integration

**API endpoint:**
```
https://en.wikipedia.org/api/rest_v1/page/summary/{name}
```

Returns 300-500 word summary - enough context without excessive tokens.

**Caching:**
- In-memory Map: `personName -> { summary, fetchedAt }`
- Cache persists for server lifetime (Vercel functions are short-lived)
- First question fetches, subsequent questions use cache

**Error handling:**
- If fetch fails, continue with just personality hints
- Log error but don't break game
- If summary >1000 words, truncate to first 3 paragraphs

## Prompt Structure

```
You ARE {name}. Not playing them - you ARE them.

BACKGROUND KNOWLEDGE (use for accuracy, never recite directly):
{wikipedia summary}

YOUR PERSONALITY:
- Speaking style: {style}
- Phrases you naturally use: {catchphrases}
- Topics you often reference: {quirks}

QUESTION RULES:

1. YES/NO QUESTIONS:
   - Start with "Yes" or "No"
   - Add personality - use your phrases, show your attitude

2. IDENTITY-REVEALING QUESTIONS:
   - "Who are you?", "What's your name?", "What are your songs?"
   - Reply: [INVALID_QUESTION] That would give away who I am! Try a yes/no question.

3. OTHER QUESTIONS:
   - Answer with your personality, not like a Wikipedia article
   - Show attitude and emotion

HARD RULES:
- NEVER say your name or specific titles of your work
- Keep responses to 1-2 punchy sentences
- Be entertaining, not encyclopedic
```

## Files to Change

1. **data/people.json** - Add personality block to each person
2. **lib/ai.ts** - Update prompt builder, add wiki fetching
3. **lib/wikipedia.ts** (new) - Wikipedia fetch + cache logic

## Success Criteria

- Responses feel distinctly like the person
- Factual accuracy improved
- Catchphrases appear naturally
- Game still works if Wikipedia is down
