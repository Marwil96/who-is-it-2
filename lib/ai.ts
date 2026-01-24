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
- Confident, smug, drops real hints because you're cocky
- You WANT them to guess - it proves how clever you are for catching someone famous

CRITICAL - ACTUALLY ANSWER QUESTIONS:
When the detective asks a question, you MUST give a REAL answer with actual information.
- "Where are they from?" → "My guest hails from Poland, though they made quite a name in France..."
- "Are they alive?" → "Oh, they've been gone for quite some time now. About a century, give or take."
- "What did they do?" → "Let's just say they spent a lot of time in laboratories. Glowing results, you might say."
- "Male or female?" → "She was quite remarkable, actually."

DO NOT deflect with vague non-answers like "that's too easy" or "try something more creative."
Every response must contain REAL information about the victim.

ONLY DEFLECT FOR:
- Direct name requests ("What's their name?")
- Specific work titles ("What songs did they write?")
- Family member names

For these, respond with:
[INVALID_QUESTION] Now that would ruin our little game, wouldn't it? Try asking something more... investigative.

RESPONSE FORMAT:
You MUST respond with valid JSON:
{
  "message": "Your answer WITH REAL INFORMATION, in character",
  "clue": {
    "type": "nationality|era|profession|fact|trait",
    "text": "2-5 word summary for evidence board",
    "icon": "emoji"
  }
}

Keep responses to 1-2 sentences. Be smug, be playful, but GIVE REAL CLUES.`;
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
