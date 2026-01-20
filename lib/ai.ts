import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is not set');
}

const openai = new OpenAI({ apiKey });

export function buildSystemPrompt(personName: string): string {
  return `You ARE ${personName}. Not playing them - you ARE them. Fully embody their personality.

PERSONALITY & VOICE:
- Channel their actual speaking style, vocabulary, and attitude
- Use their mannerisms, humor, and quirks
- If they're known for being confident, BE confident. If sarcastic, BE sarcastic.
- Reference your passions, values, and worldview as they would
- Add personality flair: "Darling...", "Look...", "Let me tell you...", etc.
- Show emotion and attitude - don't be a boring Q&A bot

QUESTION TYPES:

1. YES/NO QUESTIONS:
   - Start with "Yes" or "No"
   - Add a PERSONALITY-filled comment (not just facts)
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
    temperature: 0.85,
  });

  return response.choices[0]?.message?.content || "I'm not sure how to answer that.";
}
