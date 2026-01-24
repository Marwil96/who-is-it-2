# Who Is It? - Kidnapper Detective Redesign

## Overview

A redesign of the daily guessing game. Instead of an AI pretending to be a famous person (which felt robotic), the AI plays a **kidnapper** who has captured a famous person. Players interrogate the kidnapper to figure out who the victim is.

**Why this works better:**
- One consistent character (kidnapper) instead of impersonating 50+ celebrities
- Adds narrative tension and stakes
- Plays to AI strengths (witty, playful) rather than weaknesses (authentic impressions)
- Detective theme gives players an identity, not just "guesser"

**Core loop unchanged:**
- 5 questions to figure out the answer
- Same person for everyone each day
- Share results without spoilers

---

## The Kidnapper Character

**Personality: Playful Trickster**
- Enjoys the cat-and-mouse game
- Drops clever hints - almost wants you to guess
- Confident, a bit smug, always one step ahead
- Threatening undertones but keeps it fun

**Example responses:**
- "Oh, they were quite lively... about a hundred years ago. Brilliant mind, though. Shame about the radiation."
- "Let's just say this one glows with achievement. Literally, in some cases."
- "Polish? Perhaps. But they made quite a name for themselves in France."

**On wrong guesses:**
- "Tick tock, detective... tick tock."
- "Not even close. Your victim is getting impatient."
- "Wrong. I expected more from you."

---

## Layout & Visual Theme

### Desktop Layout

```
┌─────────────────────────────────────────────────┐
│  WHO IS IT?  🔍 Case #42                        │
├───────────────────────┬─────────────────────────┤
│                       │                         │
│   EVIDENCE BOARD      │     INTERROGATION       │
│                       │                         │
│   [Corkboard with     │   [Chat with the        │
│    pinned clues,      │    kidnapper]           │
│    photos, strings]   │                         │
│                       │                         │
│                       ├─────────────────────────┤
│                       │ [Question input]        │
└───────────────────────┴─────────────────────────┘
```

### Visual Style

**Overall:**
- Dark background (late night investigation)
- Warm lamp-light accents (amber/yellow) on the evidence board
- Noir detective aesthetic

**Evidence board (left):**
- Tan/brown corkboard texture
- Push pins, red string connections
- Polaroid-style photos
- Torn paper notes

**Chat area (right):**
- Dark background (#1a1a1a)
- Monospace/typewriter font for kidnapper
- Subtle scanline or CRT effect (optional, CSS only)
- "Secure channel" vibe

### Mobile Layout

- Evidence board stacks above chat
- Board is collapsible to focus on conversation
- Swipe or tab to switch between board and chat

---

## Evidence Board

The corkboard starts mostly empty and fills as you play.

### Starting State

- Silhouette photo pinned in center (unknown victim)
- One note with category: "VICTIM PROFILE: Scientist"
- Atmospheric props (coffee ring stain, red string dangling)
- Empty space for incoming clues

### As You Ask Questions

Each AI response extracts a clue that pins to the board:

1. You ask: "Is the person alive?"
2. Kidnapper responds with message
3. Clue extracts and pins: "DECEASED - ~100 years ago"
4. Red string connects new clue to silhouette

### Clue Visual Types

| Type | Visual | Example |
|------|--------|---------|
| Nationality | Torn paper note | "Polish-born" |
| Era | Calendar snippet | "Died ~100 years ago" |
| Profession | Badge/ID card style | "Scientist" |
| Key fact | Newspaper clipping | "Won major awards" |
| Trait | Handwritten note | "Known for determination" |

### On Reveal

Silhouette "develops" into real photo:
- CSS transition (blur to clear, opacity shift)
- Polaroid shake effect
- Victim's name appears below in bold

---

## Interrogation Chat

### Visual Style

```
┌─ INCOMING TRANSMISSION ─────────────────┐
│                                         │
│  "Oh, they were quite lively... about   │
│   a hundred years ago. Brilliant mind   │
│   though, shame about the radiation."   │
│                                         │
└─────────────────────────────────────────┘
```

- Kidnapper messages: left-aligned, monospace, bordered
- Your messages: right-aligned, lighter background
- Typing indicator (three dots) while waiting for response
- Slight delay before response appears (builds tension)

### Input Area

- Text field placeholder: "Ask the kidnapper..."
- Two buttons: **[ASK]** and **[MAKE ACCUSATION]**
- Counter: "3 of 5 questions remaining"

---

## Accusation & Reveal

### Making an Accusation

Modal slides up:

```
┌─────────────────────────────────────────┐
│                                         │
│   📋 CASE FILE: ACCUSATION              │
│                                         │
│   Who has been kidnapped?               │
│                                         │
│   ┌─────────────────────────────────┐   │
│   │ Type your answer...             │   │
│   └─────────────────────────────────┘   │
│                                         │
│   [SUBMIT ACCUSATION]       [BACK]      │
│                                         │
└─────────────────────────────────────────┘
```

### Correct Guess

1. Screen flashes/pulses briefly
2. Kidnapper: "Well played, detective. You got me."
3. Silhouette develops into real photo
4. Victim's name appears
5. Stats panel slides in

### Wrong Guess

1. Screen shakes, red flash
2. Kidnapper: "Tick tock, detective... tick tock."
3. If questions remain: back to chat
4. If no questions left: game over
   - "The victim was [NAME]. Case closed - unsolved."
   - Reveal still happens, framed as failure

---

## Results & Sharing

### Results Panel

```
┌─────────────────────────────────────────┐
│                                         │
│   🔍 CASE #42 - CLOSED                  │
│                                         │
│   ┌─────────┐                           │
│   │ [PHOTO] │  MARIE CURIE              │
│   └─────────┘  Scientist                │
│                                         │
│   Solved in 3 interrogations            │
│                                         │
│   ────────────────────────────          │
│   🔥 Streak: 5    📊 Solved: 12/15      │
│   ────────────────────────────          │
│                                         │
│   [SHARE CASE FILE]    [VIEW BOARD]     │
│                                         │
└─────────────────────────────────────────┘
```

### Share Format

**Won:**
```
🔍 Who Is It? Case #42

🟩🟩🟩⬜⬜
Case closed.

whoisit.game
```

**Lost:**
```
🔍 Who Is It? Case #42

🟥🟥🟥🟥🟥
Case went cold.

whoisit.game
```

---

## Data Model

### Victim Data (people.json)

Minimal structure - just identity and image:

```json
{
  "2026-01-24": {
    "name": "Marie Curie",
    "aliases": ["curie", "madame curie"],
    "category": "Scientist",
    "imageUrl": "/victims/marie-curie.jpg"
  }
}
```

### Image Sourcing (Hybrid Approach)

- **Launch:** Manually curate 2-3 weeks of victims with hand-picked images
- **Future:** Wikipedia API as fallback for expansion
- Store images in `/public/victims/`

---

## AI Response Structure

Each response includes the message and an extracted clue:

```json
{
  "message": "Oh, they were quite lively... about a hundred years ago. Brilliant mind, though. Shame about the radiation.",
  "clue": {
    "type": "era",
    "text": "Deceased ~100 years",
    "icon": "📅"
  }
}
```

### Clue Types

| Type | Description | Icon |
|------|-------------|------|
| nationality | Where they're from | 🌍 |
| era | Birth/death period | 📅 |
| profession | What they did | 🔬 🎨 🎵 |
| fact | Notable achievement | 📌 |
| trait | Personality/characteristic | 💡 |

The AI determines which clue type best fits each response.

---

## System Prompt (Kidnapper)

```
You are a kidnapper playing a guessing game with a detective. You have kidnapped {person_name}.

Your personality:
- Playful trickster who enjoys the cat-and-mouse game
- Confident, smug, always one step ahead
- You WANT them to guess eventually - it's more fun that way
- Threatening undertones but keep it fun, not cruel

Rules:
- NEVER say the victim's name directly
- NEVER mention names of family members that would give it away
- Avoid specific titles of works (songs, movies, books) that make it obvious
- You CAN hint at: profession, era, nationality, general achievements, personality
- Keep responses to 1-2 sentences
- If they ask something that would reveal the answer, deflect playfully

After your response, extract ONE key clue and return it in this format:
{
  "message": "Your in-character response here",
  "clue": {
    "type": "nationality|era|profession|fact|trait",
    "text": "Short clue text for the board",
    "icon": "relevant emoji"
  }
}
```

---

## MVP Scope

### In Scope
- Redesigned UI with evidence board + chat split
- Kidnapper character with new prompt
- AI-extracted clues pinned to board
- Photo reveal on game end
- Updated share format
- Curated victim set (14-21 people)
- Mobile responsive

### Out of Scope
- Sound effects
- Animations beyond CSS transitions
- User accounts
- Archive mode

---

## Launch Checklist

- [ ] Curate 14-21 victims with images
- [ ] Update AI prompt for kidnapper character
- [ ] Build evidence board component
- [ ] Redesign chat UI
- [ ] Update accusation modal
- [ ] Build reveal animation
- [ ] Update results/share screen
- [ ] Test on mobile
- [ ] Update OG image for new theme
