import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is not set');
}

const openai = new OpenAI({ apiKey });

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
