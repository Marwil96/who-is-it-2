import { NextResponse } from 'next/server';
import { getTodaysPerson, getPuzzleNumber, getCategoryEmoji } from '@/lib/people';

export async function GET() {
  const today = new Date().toISOString().split('T')[0];
  const person = getTodaysPerson();

  if (!person) {
    return NextResponse.json(
      { error: 'No puzzle configured for today' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    category: person.category,
    categoryEmoji: getCategoryEmoji(person.category),
    puzzleNumber: getPuzzleNumber(today),
  });
}
