import { NextRequest, NextResponse } from 'next/server';
import { getTodaysPerson } from '@/lib/people';
import { askQuestion } from '@/lib/ai';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { question, previousQA = [] } = body;

    if (!question || typeof question !== 'string') {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    const MAX_QUESTION_LENGTH = 500;
    if (question.length > MAX_QUESTION_LENGTH) {
      return NextResponse.json(
        { error: `Question must be ${MAX_QUESTION_LENGTH} characters or less` },
        { status: 400 }
      );
    }

    if (!Array.isArray(previousQA) ||
        !previousQA.every(qa =>
          typeof qa === 'object' &&
          qa !== null &&
          typeof qa.question === 'string' &&
          typeof qa.answer === 'string'
        )) {
      return NextResponse.json(
        { error: 'Invalid previousQA format' },
        { status: 400 }
      );
    }

    if (previousQA.length >= 10) {
      return NextResponse.json(
        { error: 'Maximum questions reached' },
        { status: 400 }
      );
    }

    const person = getTodaysPerson();
    if (!person) {
      return NextResponse.json(
        { error: 'No person configured for today' },
        { status: 404 }
      );
    }

    const answer = await askQuestion(person.name, question, previousQA);

    return NextResponse.json({ answer });
  } catch (error) {
    console.error('Error in /api/ask:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
