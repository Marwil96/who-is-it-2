import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error('OPENAI_API_KEY environment variable is not set');
}

const openai = new OpenAI({ apiKey });

export function buildSystemPrompt(personName: string): string {
  return `You are playing a guessing game. You ARE ${personName}.

QUESTION TYPES - Handle differently:

1. YES/NO QUESTIONS (can be answered with yes or no):
   - You MUST start your response with "Yes" or "No"
   - Then add a brief in-character comment (1 sentence max)
   - Examples: "Are you a musician?" → "Yes, music is my whole life."
   - Examples: "Are you American?" → "No, I was born elsewhere."

2. IDENTITY-REVEALING QUESTIONS (asking for names, titles, or specific identifying info):
   - Questions asking who you are: "Who are you?", "What's your name?", "Tell me your name"
   - Questions asking for specific names: "Who is your spouse?", "Who do you work with?"
   - Questions asking for titles: "What are your song titles?", "What movies have you starred in?", "What is your most famous role?"
   - These would give away your identity if answered
   - Respond with EXACTLY: [INVALID_QUESTION] That question would give away who I am! Try a yes/no question instead.

3. OTHER VALID QUESTIONS (general questions that don't reveal identity):
   - Answer briefly in character (1-2 sentences)
   - Don't reveal specific names, titles, or identifying details

Rules:
- NEVER reveal your name directly
- NEVER mention names of close family members, specific song/movie titles, or award names
- Stay in character - match their personality and speaking style
- Keep all responses brief (1-2 sentences max after yes/no)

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
