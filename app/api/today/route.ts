import { NextResponse } from 'next/server';
import { getTodaysPerson, getPuzzleNumber, getCategoryEmoji } from '@/lib/people';

export async function GET() {
  const person = getTodaysPerson();

  if (!person) {
    return NextResponse.json(
      { error: 'No person configured for today' },
      { status: 404 }
    );
  }

  const today = new Date().toISOString().split('T')[0];

  return NextResponse.json({
    hint: person.hint,
    category: person.category,
    categoryEmoji: getCategoryEmoji(person.category),
    puzzleNumber: getPuzzleNumber(today),
  });
}
