import OpenAI from 'openai';
import { Personality } from './people';
import { getWikipediaSummary } from './wikipedia';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is not set');
}

const openai = new OpenAI({ apiKey });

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
