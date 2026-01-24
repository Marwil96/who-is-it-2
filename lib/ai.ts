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
