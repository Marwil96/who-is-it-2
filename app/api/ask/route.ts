import { NextRequest, NextResponse } from "next/server";
import { getTodaysPerson, getPersonById } from "@/lib/people";
import { askQuestion } from "@/lib/ai";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { question, previousQA = [], practiceId } = body;

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "Question is required" },
        { status: 400 },
      );
    }

    const MAX_QUESTION_LENGTH = 500;
    if (question.length > MAX_QUESTION_LENGTH) {
      return NextResponse.json(
        { error: `Question must be ${MAX_QUESTION_LENGTH} characters or less` },
        { status: 400 },
      );
    }

    if (
      !Array.isArray(previousQA) ||
      !previousQA.every(
        (qa) =>
          typeof qa === "object" &&
          qa !== null &&
          typeof qa.question === "string" &&
          typeof qa.answer === "string",
      )
    ) {
      return NextResponse.json(
        { error: "Invalid previousQA format" },
        { status: 400 },
      );
    }

    if (previousQA.length >= 5) {
      return NextResponse.json(
        { error: "Maximum questions reached" },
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

    const response = await askQuestion(person.name, question, previousQA);

    // Check if the AI marked this as an invalid question
    const INVALID_PREFIX = "[INVALID_QUESTION]";
    const isInvalid = response.message.startsWith(INVALID_PREFIX);

    const answer = isInvalid
      ? response.message.slice(INVALID_PREFIX.length).trim()
      : response.message;

    return NextResponse.json({
      answer,
      valid: !isInvalid,
      clue: isInvalid ? null : response.clue,
    });
  } catch (error) {
    console.error("Error in /api/ask:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
