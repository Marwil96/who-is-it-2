import { NextRequest, NextResponse } from "next/server";
import { getRandomPerson, getCategoryEmoji } from "@/lib/people";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { excludeIds = [] } = body;

    const person = getRandomPerson(excludeIds);
    if (!person) {
      return NextResponse.json(
        { error: "No people available for practice" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      practiceId: person.id,
      category: person.category,
      categoryEmoji: getCategoryEmoji(person.category),
    });
  } catch (error) {
    console.error("Error in /api/practice:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
