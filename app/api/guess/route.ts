import { NextRequest, NextResponse } from "next/server";
import {
  getTodaysPerson,
  getPersonById,
  checkGuess,
  getPuzzleNumber,
  getCategoryEmoji,
} from "@/lib/people";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { guess: rawGuess, practiceId } = body;

    if (!rawGuess || typeof rawGuess !== "string") {
      return NextResponse.json({ error: "Guess is required" }, { status: 400 });
    }

    const guess = rawGuess.trim();
    if (!guess) {
      return NextResponse.json({ error: "Guess is required" }, { status: 400 });
    }

    const MAX_GUESS_LENGTH = 200;
    if (guess.length > MAX_GUESS_LENGTH) {
      return NextResponse.json(
        { error: `Guess must be ${MAX_GUESS_LENGTH} characters or less` },
        { status: 400 },
      );
    }

    // Get person - either practice mode or daily mode
    const person = practiceId ? getPersonById(practiceId) : getTodaysPerson();
    if (!person) {
      return NextResponse.json(
        {
          error: practiceId
            ? "Invalid practice session"
            : "No person configured for today",
        },
        { status: 404 },
      );
    }

    const correct = checkGuess(guess, person);
    const today = new Date().toISOString().split("T")[0];

    return NextResponse.json({
      correct,
      person: {
        name: person.name,
        category: person.category,
        imageUrl: person.imageUrl,
      },
      puzzleNumber: practiceId ? 0 : getPuzzleNumber(today), // 0 for practice mode
      categoryEmoji: getCategoryEmoji(person.category),
      isPractice: !!practiceId,
    });
  } catch (error) {
    console.error("Error in /api/guess:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
