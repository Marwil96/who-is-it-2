# Who Is It? - Design Document

## Overview

A daily web game where an AI pretends to be a famous person. Players get 5 questions to figure out who it is.

**The hook:**

- Same mystery person for everyone each day (like Wordle)
- AI responds in character with short 1-2 sentence answers
- Share your results with an emoji grid without spoiling it

**Tech stack:**

- Next.js 14 (App Router)
- Vercel for hosting
- OpenAI GPT-4o-mini for AI responses
- Local storage for stats/streaks
- JSON file for daily person curation

---

## User Flow & Gameplay

### Landing on the site

1. Player sees today's game: a chat interface with a hint (e.g., "Today's person: Entertainer")
2. Brief instructions if first visit (stored in local storage)
3. Question counter showing "5 questions remaining"

### The gameplay loop

1. Player types a question (e.g., "Are you still alive?")
2. AI responds in character: "Very much so. I just performed last month, actually."
3. Question counter decrements to 4
4. Player chooses: **Ask another question** or **Make a guess**

### Making a guess

- Text input for the person's name
- Fuzzy matching handles "Beyonce" vs "Beyoncé" vs "Beyoncé Knowles"
- Correct → Win screen with stats and share button
- Wrong → If questions remain, continue playing. If none left, lose screen.

### End states

- **Win:** "You got it! It was [Person Name]" + stats + share button
- **Lose:** "The answer was [Person Name]" + stats + share button
- Both show: questions used, current streak, best streak

### Returning later same day

- Game state persists in local storage
- If completed, show results (no replaying today's puzzle)
- Countdown timer to next day's puzzle

---

## Technical Architecture

### Project structure

```
/app
  /page.tsx           → Main game UI
  /api/ask/route.ts   → AI question endpoint
  /api/guess/route.ts → Validate guess endpoint
/lib
  /game.ts            → Game logic utilities
  /ai.ts              → OpenAI integration
  /fuzzy.ts           → Name matching logic
/data
  /people.json        → Daily person schedule
/components
  /Chat.tsx           → Question/answer display
  /QuestionInput.tsx  → Input for questions
  /GuessModal.tsx     → Guess submission UI
  /Results.tsx        → Win/lose screen + share
  /Stats.tsx          → Streak and stats display
```

### API routes (server-side, hidden from players)

**POST /api/ask**

- Receives: player's question, game session
- Validates: question count, not already completed
- Calls GPT-4o-mini with the mystery person prompt
- Returns: AI's in-character response

**POST /api/guess**

- Receives: player's guess
- Compares against today's person (fuzzy match)
- Returns: correct/incorrect + reveal if game over

### Why server-side matters

- The mystery person's name lives only on the server
- Players can't inspect network requests to cheat
- Prompt engineering stays hidden

---

## Data Model & State

### Daily person schedule (`/data/people.json`)

```json
{
  "2026-01-20": {
    "name": "Albert Einstein",
    "aliases": ["einstein"],
    "hint": "Physicist",
    "difficulty": "easy"
  },
  "2026-01-21": {
    "name": "Beyoncé",
    "aliases": ["beyonce", "beyonce knowles"],
    "hint": "Entertainer",
    "difficulty": "medium"
  }
}
```

### Local storage (player's browser)

```json
{
  "currentGame": {
    "date": "2026-01-20",
    "questions": [{ "q": "Are you alive?", "a": "No, I passed..." }],
    "status": "playing|won|lost",
    "guessedIn": null
  },
  "stats": {
    "played": 12,
    "won": 9,
    "currentStreak": 3,
    "maxStreak": 7,
    "distribution": [1, 2, 3, 2, 1]
  }
}
```

### Key design decisions

- `aliases` array handles spelling variations for fuzzy matching
- `hint` gives players a starting category without giving away too much
- `difficulty` is optional - useful for curation (balance easy/hard days)
- Stats mirror Wordle's format (familiar to players)
- `distribution` tracks how many questions players typically need

---

## AI Prompt Engineering

### System prompt

```
You are playing a guessing game. You ARE {person_name}.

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

The player is trying to guess who you are. Make it fun but fair.
```

### Guarding against exploits

- "What's your name?" → "Now that would ruin the game, wouldn't it?"
- Prompt injection attempts get deflected by the strong system prompt

---

## Shareable Results

### The share format

```
Who Is It? #42 🎭

🟩🟩🟩⬜⬜

whoisit.game
```

### Components

- `#42` = Puzzle number (days since launch)
- `🎭` = Category emoji matching the hint
- Grid = Filled squares for questions used, empty for remaining
- URL = Domain for new players

### Win vs lose variants

```
// Won in 3 questions
Who Is It? #42 🎭
🟩🟩🟩⬜⬜
whoisit.game

// Lost (used all 5, wrong guess)
Who Is It? #42 🎭
🟥🟥🟥🟥🟥
whoisit.game
```

---

## MVP Scope

### In scope

- Single-page game with chat interface
- 5 questions, 1 guess mechanic
- AI responses via GPT-4o-mini
- Local storage for stats and streaks
- Share button with emoji grid
- JSON-based daily person curation
- Mobile-responsive design

### Out of scope (for now)

- User accounts / authentication
- Leaderboards
- Multiplayer modes
- Admin dashboard
- Analytics beyond basic Vercel stats

---

## Future Ideas (post-launch)

- Accounts for cross-device streaks
- "Hard mode" - stricter AI responses
- Themed weeks (80s musicians, scientists, etc.)
- Hint system (sacrifice a question for a clue)
- Archive mode - play past puzzles
- Discord bot version
- Hint system (sacrifice a question for a clue)

---

## Launch Checklist

- [ ] Domain name (whoisit.game, whoami.game, etc.)
- [ ] Seed 7-14 days of people in JSON
- [ ] Test prompt with ~10 different celebrities
- [ ] Mobile testing
- [ ] OG image for social sharing
